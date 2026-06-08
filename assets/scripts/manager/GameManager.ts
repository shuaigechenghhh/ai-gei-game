
// Created by carolsail 
const { ccclass, property } = cc._decorator;

import { ENUM_AUDIO_CLIP, ENUM_GAME_STATUS, ENUM_UI_TYPE } from "../Enum";
import { StaticInstance } from "../StaticInstance";
import AudioManager from "./AudioManager";
import DataManager from "./DataManager";
import PoolManager from "./PoolManager";

@ccclass
export default class GameManager extends cc.Component {

    stage: cc.Node = null


    onLoad() {
        StaticInstance.setGameManager(this)
        this.stage = cc.find('Stage', this.node)
    }

    onDestroy() { }

    // 开始游戏
    onGameStart() {
        DataManager.instance.reset()
        this.initGame()
    }

    // 结束游戏
    onGameOver(layer: ENUM_UI_TYPE) {
        DataManager.instance.status = ENUM_GAME_STATUS.UNRUNING
        StaticInstance.uiManager.setMainTimer(false)
        StaticInstance.uiManager.setMainTimerSound(false)
        if (layer == ENUM_UI_TYPE.WIN) {
            AudioManager.instance.playSound(ENUM_AUDIO_CLIP.WIN)
            this.scheduleOnce(() => {
                StaticInstance.uiManager.toggle(ENUM_UI_TYPE.WIN)
            }, 0.3)
        } else {
            AudioManager.instance.playSound(ENUM_AUDIO_CLIP.LOSE)
            this.scheduleOnce(() => {
                StaticInstance.uiManager.toggle(ENUM_UI_TYPE.LOSE)
            }, 0.3)
        }
    }

    // 初始化游戏
    initGame() {
        // 初始化
        DataManager.instance.status = ENUM_GAME_STATUS.UNRUNING
        StaticInstance.uiManager.setTipReset()
        this.stage.removeAllChildren()
        // 加载关卡
        PoolManager.instance.getNode(`Level${DataManager.instance.level}`, this.stage, cc.v3(0, 0, 0))
        // ui渲染
        StaticInstance.uiManager.setMainTimer(true)
        DataManager.instance.status = ENUM_GAME_STATUS.RUNING
    }
}
