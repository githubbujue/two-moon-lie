import api from './api';
import type { ApiResponse } from './api';

// 卦象输入
export interface HexagramInput {
  number1: number;
  number2: number;
  number3: number;
  question?: string;
}

// 三爻卦（上卦/下卦）
export interface TrigramData {
  name: string;
  symbol?: string;
  lines: string[];
  wuXing?: string;
  direction?: string;
}

// 卦象结果
export interface HexagramResult {
  hexagram: string;           // 上下卦组合名（如"震乾"）
  fullName?: string;          // 完整卦名（如"天雷无妄"）
  lines?: string[];           // 六爻
  upperTrigram: TrigramData | string;   // 上卦
  lowerTrigram: TrigramData | string;   // 下卦
  movingLine: number;         // 动爻（1-6）
  changingHexagram: string;    // 变卦名
  changingLines?: string[];    // 变卦六爻
  meaning?: string;           // 卦义描述
  explanation?: string;       // 解释说明
  inputNumbers?: number[];    // 输入数字
}

// 占卜记录
export interface DivinationRecord {
  id: number;
  method: string;
  inputData: HexagramInput | { numbers: number[] };
  resultData: HexagramResult;
  interpretation?: string;
  conversations?: Array<{ role: 'user' | 'assistant'; content: string }>;
  question?: string;
  createdAt: string;
}

// 分页结果
export interface PaginatedResult<T> {
  records: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 占卜方法
export interface DivinationMethod {
  method: string;
  name: string;
  description: string;
  available: boolean;
}

// 梅花易数起卦
export function divinateMeiHua(input: HexagramInput): Promise<ApiResponse<{ result: any; recordId: number | null }>> {
  return api.post('/divination/meihua', { 
    numbers: [input.number1, input.number2, input.number3],
    question: input.question || undefined
  });
}

// 获取历史记录
export function getHistory(page = 1, pageSize = 10): Promise<ApiResponse<{ records: DivinationRecord[]; pagination: any }>> {
  return api.get('/divination/records', { params: { page, pageSize } });
}

// 获取单条记录
export function getRecord(id: number): Promise<ApiResponse<{ record: DivinationRecord }>> {
  return api.get(`/divination/records/${id}`);
}

// AI 解读
export function interpretHexagram(id: number): Promise<ApiResponse<{ interpretation: string }>> {
  return api.post(`/divination/${id}/interpret`);
}

// 追问对话
export function chatWithAI(id: number, question: string): Promise<ApiResponse<{ answer: string; conversations: { role: string; content: string }[] }>> {
  return api.post(`/divination/${id}/chat`, { question });
}

// 删除记录
export function deleteRecord(id: number): Promise<ApiResponse<null>> {
  return api.delete(`/divination/${id}`);
}

// 获取占卜方法列表
export function getMethods(): Promise<ApiResponse<{ methods: DivinationMethod[] }>> {
  return api.get('/divination/methods');
}
