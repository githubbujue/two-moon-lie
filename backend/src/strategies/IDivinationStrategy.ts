/**
 * 占卜策略接口
 * 所有占卜方法都需要实现此接口
 */
export interface IDivinationStrategy {
  /**
   * 执行占卜
   * @param input 占卜输入数据
   * @returns 占卜结果
   */
  divine(input: any): any;

  /**
   * 获取策略名称
   */
  getName(): string;

  /**
   * 获取策略描述
   */
  getDescription(): string;
}
