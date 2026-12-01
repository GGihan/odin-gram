// components/ui/Tabs/Tabs.tsx
import * as RadixTabs from '@radix-ui/react-tabs';
import styles from './Tabs.module.css';

export const Tabs = RadixTabs.Root;

export function TabsList({ className, ...props }: RadixTabs.TabsListProps) {
  return (
    <RadixTabs.List
      className={`${styles.list} ${className ?? ''}`}
      {...props}
    />
  );
}

export function TabsTrigger({
  className,
  ...props
}: RadixTabs.TabsTriggerProps) {
  return (
    <RadixTabs.Trigger
      className={`${styles.trigger} ${className ?? ''}`}
      {...props}
    />
  );
}

export function TabsContent({
  className,
  ...props
}: RadixTabs.TabsContentProps) {
  return (
    <RadixTabs.Content
      className={`${styles.content} ${className ?? ''}`}
      {...props}
    />
  );
}
