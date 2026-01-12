import { ref } from "vue";

export function useEnterSubmit(callback: () => void) {
  const formRef = ref<HTMLFormElement | null>(null);

  const onKeyDown = (event: Event | KeyboardEvent) => {
    event.stopPropagation();

    if (
      event instanceof KeyboardEvent &&
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.isComposing
    ) {
      formRef.value?.requestSubmit();
      callback();
      event.preventDefault();
    }
  };

  const onKeyUp = (event: Event | KeyboardEvent) => {
    event.stopPropagation();
  };

  return { formRef, onKeyDown, onKeyUp };
}
