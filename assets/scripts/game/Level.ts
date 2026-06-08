// Created by carolsail

import { ENUM_AUDIO_CLIP, ENUM_GAME_STATUS, ENUM_UI_TYPE } from "../Enum";
import { StaticInstance } from "../StaticInstance";
import AudioManager from "../manager/AudioManager";
import DataManager from "../manager/DataManager";
import EffectManager from "../manager/EffectManager";
import PoolManager from "../manager/PoolManager";
import SdkManager from "../manager/SdkManager";

const { ccclass, property } = cc._decorator;

@ccclass
export default class Level extends cc.Component {

    buttons: cc.Node = null
    bottle: cc.Node = null
    fruits: cc.Node = null
    startpoint: cc.Node = null
    hand: cc.Node = null
    isShaking: boolean = false
    clickTime: number = 0
    clickInterval: number = 300


    onLoad() {
        this.buttons = this.node.getChildByName('buttons')
        if (this.buttons && this.buttons.children.length) {
            this.buttons.children.forEach(button => {
                button.on('click', this.onButtonClick, this)
            })
        }
        this.bottle = this.node.getChildByName('bottle')
        this.fruits = this.node.getChildByName('fruits')
        this.bottle.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.startpoint = this.node.getChildByName('startpoint')
        this.startpoint.opacity = 0
        this.hand = this.node.getChildByName('hand')
    }

    // 生产水果
    onButtonClick(e: cc.Button) {
        if (DataManager.instance.status == ENUM_GAME_STATUS.UNRUNING || DataManager.instance.status == ENUM_GAME_STATUS.CLOCKING) return
        const time = new Date().getTime()
        const interval = time - this.clickTime
        if (interval > this.clickInterval) {
            const tip = e.node.getChildByName('tip')
            let num = parseInt(tip.getChildByName('num').getComponent(cc.Label).string)
            if (num > 0) {
                AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK_ITEM)
                if (this.hand) this.hand.active = false
                num -= 1
                tip.getChildByName('num').getComponent(cc.Label).string = `${num}`
                this.clickTime = time
                const name = e.node.name
                EffectManager.instance.play('Collect', this.node, { pos: cc.v2(this.startpoint.x, this.startpoint.y) })
                PoolManager.instance.getNode(name, this.fruits, cc.v3(this.startpoint.x, this.startpoint.y, 0))
                if (num == 0) this.checkWin()
            }
        }
    }

    // 摇动瓶子
    onTouchStart() {
        if (DataManager.instance.status == ENUM_GAME_STATUS.UNRUNING || DataManager.instance.status == ENUM_GAME_STATUS.CLOCKING) return
        if (!this.isShaking) {
            this.isShaking = true
            EffectManager.instance.shake(this.bottle, 0.5, 20, () => {
                this.isShaking = false
            }, false)
        }
    }

    // 检测是否挑战成功
    checkWin() {
        let total = 0
        this.buttons.children.forEach(button => {
            const tip = button.getChildByName('tip')
            const num = parseInt(tip.getChildByName('num').getComponent(cc.Label).string)
            total += num
        })
        if (total == 0) {
            // 倒计时若没溢出则挑战成功(默认6s)
            DataManager.instance.status = ENUM_GAME_STATUS.CLOCKING
            StaticInstance.uiManager.setMainClockNotice().then(() => {
                let level = DataManager.instance.level + 1
                level = Math.min(level, DataManager.instance.levels)
                DataManager.instance.level = level
                if (level > DataManager.instance.levelMax) {
                    DataManager.instance.levelMax = level
                    SdkManager.instance.setRank(level)
                }
                DataManager.instance.save()
                StaticInstance.gameManager.onGameOver(ENUM_UI_TYPE.WIN)
            })
        }
    }
}
