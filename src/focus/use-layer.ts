import { useFocusState } from './focus-context.ts';
import { closeLayer, isLayerOpen, openLayer } from './screen-stack.ts';

export function useLayer(name: string) {
  const { stack, changeStack } = useFocusState();
  return {
    isOpen: isLayerOpen(stack, name),
    open: () => changeStack((current) => openLayer(current, name)),
    close: () => changeStack((current) => closeLayer(current, name)),
  };
}
