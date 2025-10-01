export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  /** 纯文本内容（如果是语音消息，可留空或放提示性文字） */
  content: string
  /** 基于 dataURL/base64 的音频（wav/webm），用于持久化重载 */
  audioUrl?: string
  /** 音频时长（秒） */
  audioDuration?: number
  error?: string
  createdAt: number
}

export interface ChatSession {
  id: string
  title: string
  createdAt: number
  messages: ChatMessage[]
  roleId?: string
}

export interface ChatRole {
  id: string
  name: string
  emoji: string
  description: string
  systemPrompt: string
}

// 角色获取结果状态（可用于 UI 细化）
export interface RoleState {
  loading: boolean
  list: ChatRole[]
  error?: string
}