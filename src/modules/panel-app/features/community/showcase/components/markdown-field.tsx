import type { ReactNode } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { MarkdownText } from '@/modules/panel-app/components/markdown-text'
import './markdown-field.css'

/**
 * A Markdown editor in one framed box: Escrever and Visualizar on top with `tools` beside them, the
 * text in mono below, growing with what is written, and an optional `footer`.
 */
export function MarkdownField({
  label,
  value,
  onChange,
  tools,
  footer,
  placeholder,
  maxLength,
  className,
}: {
  /** The accessible name of the text area. */
  label: string
  value: string
  onChange: (value: string) => void
  tools?: ReactNode
  footer?: ReactNode
  placeholder?: string
  maxLength?: number
  className?: string
}) {
  return (
    <Tabs defaultValue="write" className={['markdown-field', className].filter(Boolean).join(' ')}>
      <div className="markdown-field__bar">
        <TabsList variant="segmented" aria-label="Editor do texto">
          <TabsTrigger value="write">Escrever</TabsTrigger>
          <TabsTrigger value="preview">Visualizar</TabsTrigger>
        </TabsList>
        {tools}
      </div>
      <TabsContent value="write">
        <Textarea
          aria-label={label}
          className="markdown-field__source"
          placeholder={placeholder}
          maxLength={maxLength}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </TabsContent>
      <TabsContent value="preview" className="markdown-field__preview">
        {value.trim() ? <MarkdownText>{value}</MarkdownText> : <p>Nada escrito ainda.</p>}
      </TabsContent>
      {footer && <div className="markdown-field__footer">{footer}</div>}
    </Tabs>
  )
}
