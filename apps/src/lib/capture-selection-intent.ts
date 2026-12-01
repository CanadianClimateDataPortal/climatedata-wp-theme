// Type-only imports for the JSDoc @see references below.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type ClimateVariableBase from '@/lib/climate-variable-base';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import type { ClimateVariableInterface } from '@/types/climate-variable-interface';

/**
 * React Event handlers to respond to when a person interacts with a palpable element.
 *
 * @see {@link CaptureSelectionIntent} for the type of the function that returns these handlers.
 */
interface SelectionIntentHandlers {
	onPointerUp?: () => void;
	onClick?: () => void;
}

/**
 * The Radix package that an item comes from.
 *
 * It chooses the event that the props from {@link captureSelectionIntent}
 * listen to.
 */
type SelectableItemKind =
	/** An item from `@radix-ui/react-select`. */
	| 'radix-ui-react-select'
	/** An item from `@radix-ui/react-radio-group`. */
	| 'radix-ui-react-radio-group';

type SelectionIntentCallback<T extends string> = (value: T) => void;

export type CaptureSelectionIntent = typeof captureSelectionIntent;

/**
 * Lets a control report every item that the person activates, so that the
 * caller can update the state with it.
 *
 * A field's value can change to a default or a fallback, and the field loses
 * the choice the person made earlier. A change on any other field can do
 * this: the values chosen before may no longer be valid, and the methods and
 * getters of the current `climateVariable` instance then give a different
 * default or fallback. React re-renders the controls, and they show that
 * default or fallback instead of what was chosen.
 * On screen, the person cannot tell whether the value shown is one they
 * chose or a default or fallback. When they select the value already
 * shown, that value is stored as their choice: this is a selection intent.
 *
 * Why these props are needed: Radix Select and RadioGroup call
 * `onValueChange` only when the value of their own component changes. But it
 * doesn't know about the state outside of it. When the person activates the
 * item already shown, Radix cannot know that we still want to hear about that
 * choice, even when it is the only item.
 *
 * Each handler is a React prop named after the DOM event it answers:
 *
 * - {@link SelectableItemKind 'radix-ui-react-select'} gets `onPointerUp`,
 *   because of how Radix `Select.Item` selects: on `pointerup` for a mouse,
 *   and on `click` for any other pointer type.
 *   The browser sends `pointerup` on the release of any pointer type, before
 *   any `click`.
 *   So `onPointerUp` catches every pointer type. It does not depend on whether
 *   the item still gets a `click` once the list closes.
 *
 *   Radix `Select.Trigger` opens the list on the press (`pointerdown`) of a
 *   mouse, so the release of that press lands wherever the list is. With
 *   the Radix default, `position` 'item-aligned', `Select.Content` puts the
 *   item already shown over the trigger.
 *   That release would then count as a selection intent.
 *   `SelectContent` of `@/components/ui/select` prevents this, and nothing
 *   else does: it sets `position` 'popper', which places the list beside its
 *   trigger, not over it.
 *
 * - {@link SelectableItemKind 'radix-ui-react-radio-group'} gets `onClick`.
 *   Radix `RadioGroup.Item` is a `button`, and its own `onClick` checks it.
 *   HTML says the browser must send `click` on any activation of a `button`,
 *   not only on one with a pointer. Keyboard Space key sends it, and so does
 *   an activation of its label. So an activation of the checked radio button
 *   with the keyboard counts as one.
 *
 * @remarks Known gap:
 * in a Select list, choosing the item already shown with the keyboard (Enter
 * or Space) is not captured as a selection intent. A Select item is a `div`
 * with `role="option"`, not a `button`. Not verified yet: some assistive
 * technology may activate it with a synthetic `click` and no `pointerup`, and
 * these props would miss that too.
 *
 * @see `ClimateVariableProvider` in `@/context/climate-variable-provider`,
 *   where `climateVariable` changes.
 * @see {@link ClimateVariableInterface} in
 *   `@/types/climate-variable-interface`, and {@link ClimateVariableBase} in
 *   `@/lib/climate-variable-base`, for the getters.
 */
const captureSelectionIntent = <T extends string>(
	kind: SelectableItemKind,
	itemValue: T,
	shownValue: T | undefined,
	onSelectionIntent: SelectionIntentCallback<T>,
): SelectionIntentHandlers => {
	const handleCaptureSelectionIntent = () => {
		if (itemValue === shownValue) {
			onSelectionIntent(itemValue);
		}
	};

	/**
	 * `onPointerUp` and `onClick` here are React props, not the HTML
	 * attributes `onpointerup` and `onclick`. React uses the same names, but
	 * it does not put them on the element. In the browser, the item gets no
	 * `onclick` attribute and no `addEventListener` call. React listens once,
	 * on the element that `createRoot` renders into. When an event bubbles up
	 * there, React calls the handler props of each element on the path of
	 * that event.
	 *
	 * The caller spreads these props on a Radix item, not on a bare element.
	 * Radix already handles `pointerup` and `click` on that item. It joins the
	 * handler of the caller and its own handler through `composeEventHandlers`
	 * (`@radix-ui/primitive`), which does this:
	 *
	 *     callerHandler(event);
	 *     if (!event.defaultPrevented) radixHandler(event);
	 *
	 * So `handleCaptureSelectionIntent` runs first. Then Radix selects the
	 * item, as it does without these props. `handleCaptureSelectionIntent`
	 * never calls `preventDefault()`, so the Radix handler always runs.
	 *
	 * The element and its accessibility stay the ones that Radix renders:
	 * - A Radix `Select.Item` (`@radix-ui/react-select`) is a `div` with
	 *   `role="option"`, `tabindex="-1"`, `aria-selected` and `data-state`.
	 *   The list moves the focus and handles the keys.
	 * - A Radix `RadioGroup.Item` (`@radix-ui/react-radio-group`) is a native
	 *   `button` with `role="radio"` and `aria-checked`.
	 *
	 * These props add no attribute, no role and no key handling. The HTML of
	 * the item is the same with and without them.
	 *
	 * @see `SelectItem` in `@radix-ui/react-select`: `onPointerUp` and `onClick`.
	 * @see `Radio` in `@radix-ui/react-radio-group`: `onClick`.
	 * @see `composeEventHandlers` in `@radix-ui/primitive`.
	 */
	return kind === 'radix-ui-react-select'
		? { onPointerUp: handleCaptureSelectionIntent }
		: { onClick: handleCaptureSelectionIntent };
};

export {
	captureSelectionIntent,
}
