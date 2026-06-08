// Created by carolsail

import { ENUM_AUDIO_CLIP, ENUM_GAME_STATUS, ENUM_UI_TYPE } from "../Enum";
import { StaticInstance } from './../StaticInstance';
import AudioManager from "../manager/AudioManager";
import BaseLayer from "./Baselayer";
import DataManager from "../manager/DataManager";
import SdkManager from "../manager/SdkManager";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ExitLayer extends BaseLayer {

    nodePanel: cc.Node = null
    btnSubmit: cc.Node = null
    btnClose: cc.Node = null

    onLoad() {
        this.nodePanel = cc.find('style/panel', this.node)
        this.btnSubmit = cc.find('btn_submit', this.nodePanel)
        this.btnClose = cc.find('btn_close', this.nodePanel)
        this.btnSubmit.on('click', this.onSubmitClick, this)
        this.btnClose.on('click', this.onCloseClick, this)
    }

    onDestroy() {
        this.btnSubmit.off('click', this.onSubmitClick, this)
        this.btnClose.off('click', this.onCloseClick, this)
    }

    onEnable() {
        SdkManager.instance.toggleBannerAd(true)
        this.zoomIn(this.nodePanel)
    }

    onDisable() {
        SdkManager.instance.toggleBannerAd(false)
    }

    onCloseClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.setMainTimer(true)
        StaticInstance.uiManager.setMainTimerSound(true)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.EXIT, false)
    }

    onSubmitClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        DataManager.instance.status = ENUM_GAME_STATUS.UNRUNING
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MAIN, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.EXIT, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MENU)
    }
}
