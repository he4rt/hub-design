import { useRef, useState, type ComponentProps } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import './image-carousel.css'

/** How far a swipe has to travel, in px, to change the image. */
const SWIPE = 40

/**
 * Images one at a time, in 16:9, with arrows, dots and swipe: Radix has no carousel primitive. The
 * images out of view are hidden from assistive technology; the caption says which one is showing.
 */
export function ImageCarousel({
  images,
  label,
  className,
  ...props
}: ComponentProps<'section'> & {
  images: { src: string; alt: string; caption?: string }[]
  /** What the carousel shows, such as "Demonstrações do projeto". */
  label: string
}) {
  const [index, setIndex] = useState(0)
  const start = useRef<number | null>(null)
  const current = Math.min(index, images.length - 1)
  const many = images.length > 1
  const go = (next: number) => setIndex((next + images.length) % images.length)

  return (
    <section aria-roledescription="carrossel" aria-label={label} className={cn('ui-carousel', className)} {...props}>
      <div
        className="ui-carousel__frame"
        onPointerDown={(e) => {
          start.current = e.clientX
        }}
        onPointerUp={(e) => {
          if (start.current === null || !many) return
          const moved = e.clientX - start.current
          start.current = null
          if (Math.abs(moved) >= SWIPE) go(current + (moved < 0 ? 1 : -1))
        }}
        onPointerCancel={() => {
          start.current = null
        }}
      >
        <div className="ui-carousel__track" style={{ transform: `translateX(-${current * 100}%)` }}>
          {images.map((image, i) => (
            <div
              // An image appears once in the list, so its address is its key.
              key={image.src}
              className="ui-carousel__slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${images.length}`}
              aria-hidden={i !== current || undefined}
              inert={i !== current}
            >
              <img src={image.src} alt={image.alt} draggable={false} />
            </div>
          ))}
        </div>
        {many && (
          <>
            <button type="button" className="ui-carousel__arrow" data-side="previous" aria-label="Imagem anterior" onClick={() => go(current - 1)}>
              <ChevronLeft size={20} aria-hidden />
            </button>
            <button type="button" className="ui-carousel__arrow" data-side="next" aria-label="Próxima imagem" onClick={() => go(current + 1)}>
              <ChevronRight size={20} aria-hidden />
            </button>
          </>
        )}
      </div>
      <div className="ui-carousel__footer">
        <p className="ui-carousel__caption" aria-live="polite">
          {images[current]?.caption && (
            <>
              <span className="ui-carousel__name">{images[current].caption}</span>
              <span className="ui-carousel__rule" aria-hidden />
            </>
          )}
          <span className="ui-carousel__position">
            {current + 1} de {images.length}
          </span>
        </p>
        {many && (
          <div className="ui-carousel__dots">
            {images.map((image, i) => (
              <button
                key={image.src}
                type="button"
                className="ui-carousel__dot"
                aria-label={`Mostrar a imagem ${i + 1}`}
                aria-current={i === current || undefined}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
