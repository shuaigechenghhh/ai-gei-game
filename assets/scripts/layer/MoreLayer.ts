// Created by carolsail

import { ENUM_AUDIO_CLIP, ENUM_UI_TYPE } from "../Enum";
import { StaticInstance } from './../StaticInstance';
import AudioManager from "../manager/AudioManager";
import BaseLayer from "./Baselayer";
import DataManager from "../manager/DataManager";
import PoolManager from "../manager/PoolManager";
import UIScrollControl from "../plugins/UIScrollControl";
import ResourceManager from "../manager/ResourceManager";
import SdkManager from "../manager/SdkManager";

const { ccclass, property } = cc._decorator;

@ccclass
export default class MoreLayer extends BaseLayer {

    nodePanel: cc.Node = null
    btnClose: cc.Node = null
    scrollNode: cc.Node = null
    scrollItem: cc.Node = null

    onLoad() {
        this.nodePanel = cc.find('style/panel', this.node)
        this.btnClose = cc.find('btn_close', this.nodePanel)
        this.scrollNode = cc.find('scroll', this.nodePanel)
        this.scrollItem = PoolManager.instance.getNode('MoreItem')
        this.btnClose.on('click', this.onCloseClick, this)
    }

    onDestroy() {
        this.btnClose.off('click', this.onCloseClick, this)
    }

    onEnable() {
        this.zoomIn(this.nodePanel)
        this.rendor()
    }

    rendor() {
        const games = DataManager.instance.games
        let isScrollToTop = false
        this.scrollNode.getComponent(UIScrollControl).init(this.scrollItem, games.length, cc.size(500, 120), 0, (node: cc.Node, index: number) => {
            if (!isScrollToTop) {
                isScrollToTop = true
                this.scrollNode.getComponent(cc.ScrollView).scrollToTop()
            }
            const game = games[index]
            node.getChildByName('icon').getComponent(cc.Sprite).spriteFrame = ResourceManager.instance.getSprite(`${game.icon}`)
            node.getChildByName('title').getComponent(cc.Label).string = `${game.title}`
            if (!node.hasEventListener('click')) {
                node.on('click', () => { this.onItemClick(game) }, this)
            } else {
                node.off('click')
                node.on('click', () => { this.onItemClick(game) }, this)
            }
        }, (scroll: cc.ScrollView) => {
            // scroll.scrollToOffset(cc.v2(0, maxLevel * 110 - (scroll.node.height / 2)), 0.05)
            scroll.scrollToTop()
        })
    }

    onDisable() { }

    onItemClick(item: any) {
        let url: string = ''
        if (typeof window['wx'] == 'undefined') {
            url = item.url
        } else {
            AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
            url = item.appid
        }
        if (url) SdkManager.instance.turnToApp(url)
    }

    onCloseClick() {
        AudioManager.instance.playSound(ENUM_AUDIO_CLIP.CLICK)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MORE, false)
        StaticInstance.uiManager.toggle(ENUM_UI_TYPE.MENU)
    }
}
