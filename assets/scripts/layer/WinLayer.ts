// Created by carolsail

import { ENUM_AUDIO_CLIP, ENUM_UI_TYPE } from "../Enum";
import { StaticInstance } from './../StaticInstance';
import AudioManager from "../manager/AudioManager";
import SdkManager from "../manager/SdkManager";
import ToastManager from "../manager/ToastManager";
import HeaderLayer from "./HeaderLayer";
import DataManager from "../manager/DataManager";

const { ccclass, property } = cc._decorator;

@ccclass
export default class WinLayer extends HeaderLayer {

    nodePanel: cc.Node = null
    btnNext: cc.Node = null
    btnHome: cc.Node = null
    btnNextReward: cc.Node = null

    onLoad() {
        super.onLoad()
        this.nodePanel = cc.find('style/panel', this.node)
        this.btnNext = cc.find('buttons/btn_next', this.nodePanel)
        this.btnHome = cc.find('buttons/btn_home', this.nodePanel)
        this.btnNextReward = cc.find('buttons/btn_next_reward', this.nodePanel)
        this.btnNext.on('click', this.onNextClick, this)
        this.btnHome.on('click', this.onHomeClick, this)
        this.btnNextReward.on('click', this.onNextRewardClick, this)
    }

    onDestroy() {
        this.btnNext.off('click', this.onNextClick, this)
        this.btnHome.off('click', this.onHomeClick, this)
        this.btnNextReward.off('click', this.onNextRewardClick, this)
    }

    onEnable() {
        this.zoomIn(this.nodePanel)
        this.rendorPower()
        this.rendorKeys()
        this.rendorPowerTimer()
    }

    onDisable() { }

    onNextClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        if (DataManager.instance.power <= 0) {
            ToastManager.instance.show('能量已用完, 请先补充能量', { gravity: 'TOP', bg_color: cc.color(226, 69, 109, 255) })
        } else {
            DataManager.instance.power -= 1
            DataManager.instance.save()
            StaticInstance.transitionsManager.play(ENUM_UI_TYPE.WIN, null, () => {
                StaticInstance.gameManager.onGameStart()
            })
        }
    }

    onHomeClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MAIN, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.WIN, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MENU)
    }

    onNextRewardClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        SdkManager.instance.showVideoAd((msg: string) => {
            if (!SdkManager.instance.getPlatform()) {
                ToastManager.instance.show(msg, { gravity: 'BOTTOM', bg_color: cc.color(102, 202, 28, 255) })
            }
            StaticInstance.transitionsManager.play(ENUM_UI_TYPE.WIN, null, () => {
                StaticInstance.gameManager.onGameStart()
            })
        }, (msg: string) => {
            ToastManager.instance.show(msg, { gravity: 'BOTTOM', bg_color: cc.color(226, 69, 109, 255) })
        })
    }
}
