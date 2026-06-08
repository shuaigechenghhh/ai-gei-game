// Created by carolsail

import { ENUM_AUDIO_CLIP, ENUM_GAME_STATUS, ENUM_UI_TYPE } from "../Enum";
import { StaticInstance } from './../StaticInstance';
import AudioManager from "../manager/AudioManager";
import BaseLayer from "./Baselayer";
import DataManager from "../manager/DataManager";
import SdkManager from "../manager/SdkManager";
import ResourceManager from "../manager/ResourceManager";
import ToastManager from "../manager/ToastManager";

const { ccclass, property } = cc._decorator;

@ccclass
export default class TipLayer extends BaseLayer {

    nodePanel: cc.Node = null
    btnSubmit: cc.Node = null
    btnClose: cc.Node = null
    previewBg: cc.Node = null
    previewIcon: cc.Node = null

    onLoad() {
        this.nodePanel = cc.find('style/panel', this.node)
        this.btnSubmit = cc.find('btn_submit', this.nodePanel)
        this.btnClose = cc.find('btn_close', this.nodePanel)
        this.btnSubmit.on('click', this.onSubmitClick, this)
        this.btnClose.on('click', this.onCloseClick, this)
        this.previewBg = cc.find('preview/bg', this.nodePanel)
        this.previewIcon = cc.find('preview/icon', this.nodePanel)
    }

    onDestroy() {
        this.btnSubmit.off('click', this.onSubmitClick, this)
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
        const icon_video = this.btnSubmit.getChildByName('icon_video')
        const done = this.btnSubmit.getChildByName('done')
        if (DataManager.instance.keys > 0) {
            icon_video.active = false
        } else {
            icon_video.active = true
        }
        if (this.previewIcon.getComponent(cc.Sprite).spriteFrame) {
            done.active = true
            icon_video.active = false
        } else {
            done.active = false
        }
    }

    onCloseClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.setMainTimer(true)
        StaticInstance.uiManager.setMainTimerSound(true)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.TIP, false)
    }

    onSubmitClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        if (this.previewIcon.getComponent(cc.Sprite).spriteFrame) {
            StaticInstance.uiManager.setMainTimer(true)
            StaticInstance.uiManager.setMainTimerSound(true)
            StaticInstance.uiManager.toggle(ENUM_UI_TYPE.TIP, false)
            return
        }
        if (DataManager.instance.keys > 0) {
            DataManager.instance.keys -= 1
            DataManager.instance.save()
            this.getTip()
        } else {
            SdkManager.instance.showVideoAd((msg: string) => {
                if (!SdkManager.instance.getPlatform()) {
                    ToastManager.instance.show(msg, { gravity: 'BOTTOM', bg_color: cc.color(102, 202, 28, 255) })
                }
                this.getTip()
            }, (msg: string) => {
                ToastManager.instance.show(msg, { gravity: 'BOTTOM', bg_color: cc.color(226, 69, 109, 255) })
            })
        }
    }

    getTip() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.TIP)
        this.previewBg.active = false
        const sf = ResourceManager.instance.getSprite(`level${DataManager.instance.level}t`)
        this.previewIcon.getComponent(cc.Sprite).spriteFrame = sf
        this.rendorButton()
    }

    resetTip() {
        if (this.previewIcon) this.previewIcon.getComponent(cc.Sprite).spriteFrame = null
        if (this.previewBg) this.previewBg.active = true
    }
}
