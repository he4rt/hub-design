import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { Avatar } from './avatar'
import './avatar-stack.css'

/**
 * Up to `max` overlapping avatars of the people behind a count, such as who replied. Decorative:
 * the text beside it names the count. A plain span: Radix has no group primitive.
 */
export function AvatarStack({
  people,
  max = 3,
  size = 'xs',
  className,
  ...props
}: ComponentProps<'span'> & {
  people: { id: string; name: string; photoUrl: string | null }[]
  max?: number
  size?: ComponentProps<typeof Avatar>['size']
}) {
  return (
    <span aria-hidden className={cn('ui-avatar-stack', className)} {...props}>
      {people.slice(0, max).map((person) => (
        <Avatar key={person.id} src={person.photoUrl} name={person.name} size={size} />
      ))}
    </span>
  )
}
