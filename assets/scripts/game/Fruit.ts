// Created by carolsail

import { ENUM_COLLIDER_TAG, ENUM_GAME_STATUS, ENUM_UI_TYPE } from "../Enum";
import { StaticInstance } from "../StaticInstance";
import DataManager from "../manager/DataManager";

const { ccclass, property } = cc._decorator;

@ccclass
export default class Fruit extends cc.Component {
    // 碰撞检测
    onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
        if (DataManager.instance.status == ENUM_GAME_STATUS.UNRUNING) return
        if (otherCollider.tag == ENUM_COLLIDER_TAG.TABLE) {
            StaticInstance.gameManager.onGameOver(ENUM_UI_TYPE.LOSE)
        }
    }
}
