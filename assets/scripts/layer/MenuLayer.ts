// Created by carolsail

import { ENUM_AUDIO_CLIP, ENUM_UI_TYPE } from "../Enum";
import { StaticInstance } from './../StaticInstance';
import AudioManager from "../manager/AudioManager";
import EffectManager from "../manager/EffectManager";
import HeaderLayer from "./HeaderLayer";
import DataManager from "../manager/DataManager";
import ToastManager from "../manager/ToastManager";

const { ccclass, property } = cc._decorator;

@ccclass
export default class MenuLayer extends HeaderLayer {

    btnStart: cc.Node = null
    btnSetting: cc.Node = null
    btnGames: cc.Node = null
    btnDaily: cc.Node = null
    btnRank: cc.Node = null
    logo: cc.Node = null

    onLoad() {
        super.onLoad()
        this.btnStart = cc.find('center/btn_start', this.node)
        this.btnSetting = cc.find('center/btn_setting', this.node)
        this.btnGames = cc.find('left/btn_games', this.node)
        this.btnDaily = cc.find('right/btn_daily', this.node)
        this.btnRank = cc.find('right/btn_rank', this.node)
        this.btnStart.on('click', this.onStartClick, this)
        this.btnSetting.on('click', this.onSettingClick, this)
        this.btnGames.on('click', this.onGamesClick, this)
        this.btnDaily.on('click', this.onDailyClick, this)
        this.btnRank.on('click', this.onRankClick, this)
        this.logo = cc.find('logo', this.node)
        this.logo.on('click', this.onLogoClick, this)
    }

    onDestroy() {
        this.btnStart.off('click', this.onStartClick, this)
        this.btnSetting.off('click', this.onSettingClick, this)
        this.btnGames.off('click', this.onGamesClick, this)
        this.btnRank.off('click', this.onRankClick, this)
        this.btnDaily.off('click', this.onDailyClick, this)
    }

    onEnable() {
        this.rendorPower()
        this.rendorKeys()
        this.rendorPowerTimer()
    }

    onDisable() { }

    onStartClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        if (DataManager.instance.power <= 0) {
            ToastManager.instance.show('能量已用完, 请先补充能量', { gravity: 'TOP', bg_color: cc.color(226, 69, 109, 255) })
        } else {
            DataManager.instance.power -= 1
            DataManager.instance.save()
            StaticInstance.transitionsManager.play(ENUM_UI_TYPE.MENU, ENUM_UI_TYPE.MAIN, () => {
                StaticInstance.gameManager.onGameStart()
            })
        }
    }

    onSettingClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MENU, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.SETTING)
    }

    onGamesClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MENU, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MORE)
    }

    onRankClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MENU, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.RANK)
    }

    onDailyClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MENU, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.DAILY)
    }

    onLogoClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK_ITEM)
        EffectManager.instance.shake(this.logo, 0.5, 20)
    }
}
