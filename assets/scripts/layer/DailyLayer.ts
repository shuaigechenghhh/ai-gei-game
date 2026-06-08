// Created by carolsail

import { ENUM_AUDIO_CLIP, ENUM_GAME_STATUS, ENUM_UI_TYPE } from "../Enum";
import { StaticInstance } from './../StaticInstance';
import AudioManager from "../manager/AudioManager";
import BaseLayer from "./Baselayer";
import DataManager from "../manager/DataManager";
import SdkManager from "../manager/SdkManager";
import ToastManager from "../manager/ToastManager";
import { getZeroTimestamp } from "../Utils";

const { ccclass, property } = cc._decorator;

@ccclass
export default class DailyLayer extends BaseLayer {

    nodePanel: cc.Node = null
    btnClose: cc.Node = null
    buttons: cc.Node = null
    timestamp: number = 0

    onLoad() {
        this.nodePanel = cc.find('style/panel', this.node)
        this.buttons = cc.find('main/buttons', this.nodePanel)
        this.btnClose = cc.find('btn_close', this.nodePanel)
        this.btnClose.on('click', this.onCloseClick, this)
        this.buttons.getChildByName('btn_submit').on('click', this.onSubmitClick, this)
        this.buttons.getChildByName('btn_submit_double').on('click', this.onSubmitDoubleClick, this)
    }

    onDestroy() {
        this.btnClose.off('click', this.onCloseClick, this)
    }

    onEnable() {
        SdkManager.instance.toggleBannerAd(true)
        this.zoomIn(this.nodePanel)
        this.rendorButton()
    }

    onDisable() {
        SdkManager.instance.toggleBannerAd(false)
    }

    rendorButton() {
        this.timestamp = getZeroTimestamp()
        if (this.timestamp > DataManager.instance.lastDailyRefreshTime) {
            this.buttons.getChildByName('tip').active = false
            this.buttons.getChildByName('btn_submit').active = true
            this.buttons.getChildByName('btn_submit_double').active = true
        } else {
            this.buttons.getChildByName('tip').active = true
            this.buttons.getChildByName('btn_submit').active = false
            this.buttons.getChildByName('btn_submit_double').active = false
        }
    }

    onCloseClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.DAILY, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MENU)
    }

    onSubmitClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.COLLECT)
        DataManager.instance.keys += DataManager.instance.keysCollectByVideo
        DataManager.instance.power += DataManager.instance.powerCollectByVideo
        DataManager.instance.lastDailyRefreshTime = this.timestamp
        DataManager.instance.save()
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.DAILY, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MENU)
    }

    onSubmitDoubleClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        SdkManager.instance.showVideoAd((msg: string) => {
            if (!SdkManager.instance.getPlatform()) {
                ToastManager.instance.show(msg, { gravity: 'BOTTOM', bg_color: cc.color(102, 202, 28, 255) })
            }
            AudioManager.instance.playSound(ENUM_AUDIO_CLIP.COLLECT)
            DataManager.instance.keys += DataManager.instance.keysCollectByVideo * 2
            DataManager.instance.power += DataManager.instance.powerCollectByVideo * 2
            DataManager.instance.lastDailyRefreshTime = this.timestamp
            DataManager.instance.save()
            StaticInstance.uiManager.toggle(ENUM_UI_TYPE.DAILY, false)
            StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MENU)
        }, (msg: string) => {
            ToastManager.instance.show(msg, { gravity: 'BOTTOM', bg_color: cc.color(226, 69, 109, 255) })
        })
    }
}
