// Created by carolsail

import { ENUM_COLLIDER_TAG, ENUM_GAME_STATUS, ENUM_UI_TYPE } from "../Enum";
import { StaticInstance } from "../StaticInstance";
import DataManager from "../manager/DataManager";

const { ccclass, property } = cc._decorator;

const MAX_BOUNCE_COUNT = 3; // 最大反弹次数

@ccclass
export default class Fruit extends cc.Component {

    private bounceCount: number = 0; // 反弹次数计数
    private collider: cc.PhysicsCircleCollider | null = null; // 碰撞器组件

    onLoad() {
        this.collider = this.node.getComponent(cc.PhysicsCircleCollider);
    }

    // 碰撞检测
    onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
        if (DataManager.instance.status == ENUM_GAME_STATUS.UNRUNING) return

        // 游戏结束检测
        if (otherCollider.tag == ENUM_COLLIDER_TAG.TABLE) {
            StaticInstance.gameManager.onGameOver(ENUM_UI_TYPE.LOSE)
        }

        // 反弹次数限制
        if (this.collider && this.collider.restitution > 0) {
            this.bounceCount++;

            // 达到最大反弹次数后，取消弹性
            if (this.bounceCount >= MAX_BOUNCE_COUNT) {
                this.collider.restitution = 0;
                // 更新碰撞器
                this.collider.apply();
            }
        }
    }
}