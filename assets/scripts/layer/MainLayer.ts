// Created by carolsail

import { ENUM_AUDIO_CLIP, ENUM_GAME_STATUS, ENUM_UI_TYPE } from "../Enum";
import AudioManager from "../manager/AudioManager";
import DataManager from "../manager/DataManager";
import SdkManager from "../manager/SdkManager";
import ToastManager from "../manager/ToastManager";
import { StaticInstance } from "../StaticInstance";
import { formatSeconds } from "../Utils";
import BaseLayer from "./Baselayer";

const { ccclass, property } = cc._decorator;

@ccclass
export default class MainLayer extends BaseLayer {

    btnPause: cc.Node = null
    timerNum: cc.Node = null
    timerIndex: number = -1
    clock: cc.Node = null
    btnTip: cc.Node = null
    btnPass: cc.Node = null
    btnRestart: cc.Node = null

    onLoad() {
        this.btnPause = cc.find('btn_pause', this.node)
        this.btnPause.on('click', this.onPauseClick, this)
        this.timerNum = cc.find('timer/num', this.node)
        this.clock = cc.find('clock', this.node)
        this.btnTip = cc.find('btn_tip', this.node)
        this.btnPass = cc.find('btn_pass', this.node)
        this.btnRestart = cc.find('btn_restart', this.node)
        this.btnTip.on('click', this.onTipClick, this)
        this.btnPass.on('click', this.onPassClick, this)
        this.btnRestart.on('click', this.onRestartClick, this)
    }

    onDestroy() {
        this.btnPause.off('click', this.onPauseClick, this)
        this.btnTip.off('click', this.onTipClick, this)
        this.btnPass.off('click', this.onPassClick, this)
        this.btnRestart.off('click', this.onRestartClick, this)
    }

    onEnable() { }

    onDisable() { }

    onPauseClick() {
        if (DataManager.instance.status == ENUM_GAME_STATUS.UNRUNING || DataManager.instance.status == ENUM_GAME_STATUS.CLOCKING) return
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.setMainTimer(false)
        StaticInstance.uiManager.setMainTimerSound(false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.EXIT)
    }

    onTimerStart() {
        const label = this.timerNum.getComponent(cc.Label)
        label.string = `${DataManager.instance.timer}`
        this.unscheduleAllCallbacks()
        this.schedule(() => {
            if (DataManager.instance.timer <= 1) this.unscheduleAllCallbacks()
            DataManager.instance.timer--
            if (DataManager.instance.timer < 0) DataManager.instance.timer = 0
            label.string = `${DataManager.instance.timer}`
            this.onTimerSoundStart()
            if (DataManager.instance.timer <= 0) {
                DataManager.instance.status = ENUM_GAME_STATUS.UNRUNING
                StaticInstance.gameManager.onGameOver(ENUM_UI_TYPE.LOSE)
            }
        }, 1)
    }

    onTimerStop() {
        this.unscheduleAllCallbacks()
    }

    async onTimerSoundStart() {
        if (DataManager.instance.timer <= 5 && DataManager.instance.timer > 0 && this.timerIndex < 0) {
            this.timerIndex = await AudioManager.instance.playSound(ENUM_AUDIO_CLIP.TIMER, true)
        }
    }

    onTimerSoundStop() {
        AudioManager.instance.stopSound(this.timerIndex)
        this.timerIndex = -1
    }

    setClockNotice(seconds: number) {
        this.onTimerStop()
        this.onTimerSoundStart()
        this.clock.opacity = 255
        const tip = this.clock.getChildByName('tip')
        const tipLabel = tip.getComponent(cc.Label)
        tipLabel.unscheduleAllCallbacks()
        tipLabel.string = `${seconds}`
        return new Promise((res) => {
            tipLabel.schedule(() => {
                if (DataManager.instance.status == ENUM_GAME_STATUS.UNRUNING) {
                    this.clock.opacity = 0
                    tipLabel.unscheduleAllCallbacks()
                } else {
                    AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
                    let num = parseInt(tipLabel.string)
                    num -= 1
                    num = Math.max(0, num)
                    tipLabel.string = `${num}`
                    if (num <= 0) {
                        this.clock.opacity = 0
                        tipLabel.unscheduleAllCallbacks()
                        if (DataManager.instance.status == ENUM_GAME_STATUS.CLOCKING) res && res(null)
                    }
                }
            }, 1)
        })
    }

    onTipClick() {
        if (DataManager.instance.status == ENUM_GAME_STATUS.UNRUNING || DataManager.instance.status == ENUM_GAME_STATUS.CLOCKING) return
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.setMainTimer(false)
        StaticInstance.uiManager.setMainTimerSound(false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.TIP)
    }

    onPassClick() {
        if (DataManager.instance.status == ENUM_GAME_STATUS.UNRUNING || DataManager.instance.status == ENUM_GAME_STATUS.CLOCKING) return
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        SdkManager.instance.showVideoAd((msg: string) => {
            if (!SdkManager.instance.getPlatform()) {
                ToastManager.instance.show(msg, { gravity: 'BOTTOM', bg_color: cc.color(102, 202, 28, 255) })
            }
            let level = DataManager.instance.level + 1
            level = Math.min(level, DataManager.instance.levels)
            DataManager.instance.level = level
            if (level > DataManager.instance.levelMax) {
                DataManager.instance.levelMax = level
                SdkManager.instance.setRank(level)
            }
            DataManager.instance.save()
            StaticInstance.transitionsManager.play(null, null, () => {
                StaticInstance.gameManager.onGameStart()
            })
        }, (msg: string) => {
            ToastManager.instance.show(msg, { gravity: 'BOTTOM', bg_color: cc.color(226, 69, 109, 255) })
        })
    }

    onRestartClick() {
        if (DataManager.instance.status == ENUM_GAME_STATUS.UNRUNING || DataManager.instance.status == ENUM_GAME_STATUS.CLOCKING) return
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        DataManager.instance.status = ENUM_GAME_STATUS.UNRUNING
        StaticInstance.transitionsManager.play(null, null, () => {
            StaticInstance.gameManager.onGameStart()
        })
    }
}
