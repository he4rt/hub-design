import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { CREST_COLORS, CREST_SHAPES, CREST_SYMBOLS, type Crest } from '@/lib/squad-crest'
import { SquadCrest } from './squad-crest'
import './crest-picker.css'

/** Shape, symbol and color of a squad's crest, with the crest as it will look. */
export function CrestPicker({ value, onChange, disabled }: { value: Crest; onChange: (crest: Crest) => void; disabled?: boolean }) {
  return (
    <div className="crest-picker">
      <SquadCrest crest={value} size="lg" />
      <div className="crest-picker__groups">
        <ToggleGroup type="single" variant="chips" aria-label="Forma" disabled={disabled} value={value.shape}
          onValueChange={(v) => v && onChange({ ...value, shape: v as Crest['shape'] })}>
          {CREST_SHAPES.map((s) => <ToggleGroupItem key={s.id} value={s.id}>{s.label}</ToggleGroupItem>)}
        </ToggleGroup>
        <ToggleGroup type="single" variant="chips" aria-label="Símbolo" disabled={disabled} value={value.symbol}
          onValueChange={(v) => v && onChange({ ...value, symbol: v })}>
          {CREST_SYMBOLS.map((s) => <ToggleGroupItem key={s.id} value={s.id}>{s.label}</ToggleGroupItem>)}
        </ToggleGroup>
        <ToggleGroup type="single" variant="chips" aria-label="Cor" disabled={disabled} value={String(value.color)}
          onValueChange={(v) => v && onChange({ ...value, color: Number(v) })}>
          {CREST_COLORS.map((c) => <ToggleGroupItem key={c.id} value={String(c.id)}>{c.label}</ToggleGroupItem>)}
        </ToggleGroup>
      </div>
    </div>
  )
}
