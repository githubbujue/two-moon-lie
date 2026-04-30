import { IDivinationStrategy } from './IDivinationStrategy';
import { MeiHuaStrategy } from './meihua/MeiHuaStrategy';
import { LiuYaoStrategy } from './liuyao/LiuYaoStrategy';
import { BaZiStrategy } from './bazi/BaZiStrategy';

/**
 * 占卜策略工厂
 * 用于获取指定占卜方法的策略实例
 */
export class StrategyFactory {
  private static strategies: Map<string, IDivinationStrategy> = new Map();

  static {
    // 注册已实现的策略
    this.registerStrategy(new MeiHuaStrategy());
    // 注册预留策略（待实现）
    this.registerStrategy(new LiuYaoStrategy());
    this.registerStrategy(new BaZiStrategy());
  }

  /**
   * 注册策略
   */
  static registerStrategy(strategy: IDivinationStrategy): void {
    this.strategies.set(strategy.getName(), strategy);
  }

  /**
   * 获取策略
   */
  static getStrategy(name: string): IDivinationStrategy | null {
    return this.strategies.get(name) || null;
  }

  /**
   * 获取所有策略名称
   */
  static getStrategyNames(): string[] {
    return Array.from(this.strategies.keys());
  }

  /**
   * 获取策略描述
   */
  static getStrategyDescription(name: string): string | null {
    const strategy = this.strategies.get(name);
    return strategy ? strategy.getDescription() : null;
  }
}
