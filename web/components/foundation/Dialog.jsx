'use client';

// Adapted from the shadcn/ui New York Dialog registry item. See SHADCN-LICENSE.md.
import * as Dialog from '@radix-ui/react-dialog';

export function ConfirmationDialog({ trigger, title, description }) {
  return <Dialog.Root>
    <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="thh-dialog-overlay" />
      <Dialog.Content className="thh-dialog-content">
        <Dialog.Title>{title}</Dialog.Title>
        <Dialog.Description>{description}</Dialog.Description>
        <Dialog.Close className="thh-dialog-close">Close</Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
