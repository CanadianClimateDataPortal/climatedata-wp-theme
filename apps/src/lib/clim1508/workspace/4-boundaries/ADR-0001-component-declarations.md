Source: ADR-0001 of the frontend (Home Repo, frontend docs), status Proposed.
Snapshot date: 2026-12-04
Trimmed: nothing cut; the frontmatter folded into this header.

# ADR-0001: Component Declarations: No `React.FC`, `forwardRef` Is Legacy, `displayName` Only When Needed

**Status:** Proposed (draft).
**Date:** 2026-11-28.
**Scope:** the React apps in `frontend/repo/apps/` (React 18.3.1, `@types/react` 18.3.18, TypeScript 5.7, Vite 5).
**Applies through:** ADR-0002. New code follows this ADR. Existing code is brought to it in passing, only in a component that a change works in.

## Summary

| Pattern | Verdict | Instead |
| --- | --- | --- |
| `React.FC`, `FC`, `FunctionComponent` on a component | Bad. Not needed (the consensus of the sources below), blocks generic components, and offers legacy statics that React 19 removes. | Type the `props` parameter. |
| `forwardRef` | Legacy. React 19 makes `ref` a normal prop, and the React docs say `forwardRef` will be deprecated. On React 18 it is still the only way for a function component to receive `ref`. | Use it only when a component must receive `ref`, with a named function. Never as boilerplate. |
| `X.displayName = 'X'` on a named function | Unnecessary. React takes the name from the function. Its only effect is the label in React DevTools on the minified production build, which is not worth a line in every component. | Nothing. Keep `displayName` only in the three cases of decision 3. |
| A return type annotation on a component (`: React.ReactElement`) | Unnecessary by default. TypeScript infers it; Kent C. Dodds annotates only "unless necessary", Matt Pocock sees no need for a component, and the cheatsheet calls it optional. `React.ReactElement` also rejects `return null`. | Let TypeScript infer the return type, unless a type contract requires one. |
| Arrow function or `function` declaration | No expert consensus, and no difference at run time. The React docs and Kent C. Dodds use `function`, and Airbnb's style guide requires it; Matt Pocock and the cheatsheet use arrow functions. A generic arrow function in `.tsx` needs a workaround (`<T,>` or `<T extends …>`); a `function` declaration needs none. | Project choice: a new component is a `function` declaration, generic or not. One rule, no workaround. Existing arrow functions stay as they are. |

## Context

The code declares components in several ways. Until this ADR, the team was moving, file by file, to the shape of `apps/src/components/map-header/action-buttons.tsx`:

```tsx
export const ActionButtons = (
	props: ActionButtonsProps,
): React.ReactElement => {
	const {
		onToggleShare,
		className,
	} = props;

	return (/* ... */);
};
ActionButtons.displayName = 'ActionButtons'; // Explicit string literal, or this name would be lost in production.
```

That shape was the team's own choice. This ADR replaces it with what experts recommend. Where they agree, the ADR decides. Where they split, the ADR makes a project choice and says so, so that new code is consistent. Compared with that shape: no `React.FC` (agreed, and the shape already had none), no return type annotation by default (decision 6), no `displayName` line (decision 3), and a new component is a `function` declaration (decision 7, a project choice).

This ADR answers five questions:

1. Do we type a component with `React.FC<Props>`, or do we type its `props` parameter?
2. How do we write `forwardRef`, which React 18 still needs?
3. Does the `displayName` line do anything?
4. Do we annotate the return type of a component?
5. Do we write a component as an arrow function or as a `function` declaration?

### What the code has today

Counts in `apps/src/` on 2026-11-28:

| Pattern | Count | Where |
| --- | --- | --- |
| `React.FC`, `FC<` or `FunctionComponent` | 69 occurrences in 54 files | in many folders |
| `StepComponent`, an alias of `React.FC<StepComponentProps>` | 6 components | the download steps, see below |
| `forwardRef` | 66 calls in 26 files | 18 files in `components/ui/` (from shadcn/ui), the map layers, `context/sidebar-provider.tsx`, `components/download/step-result.tsx` |
| `forwardRef` and `React.FC` in the same file | 1 file | `components/ui/checkbox.tsx` |
| `X.displayName = '…'` | 154 assignments in 91 files | 71 in `components/ui/`. 31 have the comment "or this name would be lost in production". |

No lint rule checks any of these. `eslint.config.js` loads `typescript-eslint`, `react-hooks` and `react-refresh` only.

Under ADR-0002, all of this stays as it is until a change works in it. None of it is a bug.

### `React.FC`

The reason most often given against `React.FC` is out of date. Before `@types/react` 18, `React.FC` added a `children` prop to every component. Since version 18 it does not (`FunctionComponent<P>` takes `props: P`). Do not give that reason in a review.

These reasons still hold with `@types/react` 18.3.18:

- `React.FC` cannot declare a generic component. `const List: React.FC<ListProps<T>>` has no place to declare `T`. A typed parameter can: `const List = <T,>(props: ListProps<T>) => …` or `function List<T>(props: ListProps<T>)`.
- `React.FC` works only with a function expression (`const X: React.FC = …`). A typed parameter works with `const` and with `function`.
- The `FunctionComponent` type declares `propTypes`, `contextTypes` and `defaultProps`. These are legacy features. React 18.3 warns about `defaultProps` on function components. React 19 removes `propTypes` checks, `defaultProps` on function components, and `contextTypes`. The type offers these features to the next person who reads it.

Outside guidance agrees:

- The React TypeScript Cheatsheet says that "the general consensus today is that `React.FunctionComponent` (or the shorthand `React.FC`) is not needed". With TypeScript 5.1 and later it calls `React.FC` "mostly a stylistic choice, otherwise discouraged".
- Kent C. Dodds: "don't use `React.FC`".
- Create React App removed `React.FC` from its TypeScript template (facebook/create-react-app#8177).

Because the choice is now mostly about style, this ADR is useful mainly for consistency: there is one way, written in one place, and a reviewer can point to it.

**The download steps are a special case.** `types/download-form-interface.ts` declares `type StepComponent = React.FC<StepComponentProps>`. Six step components are declared with it, for example `const StepDataset: StepComponent = (props): React.ReactElement => {`. Here the annotation does work. `steps.tsx` renders the current step through a cast (`steps[currentStep - 1] as StepComponent`). That cast does not check the step, so the annotation on each step is the only check that the step accepts the props `steps.tsx` passes.

### `forwardRef`

In React 18, a function component can receive a `ref` only through `forwardRef`. In React 19, `ref` is a normal prop, and the React docs say that `forwardRef` "will be deprecated in a future release".

All 66 `forwardRef` calls in the code receive an anonymous arrow function:

```tsx
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	({ className, variant, size, asChild = false, ...props }, ref) => {
		// …
	}
);
Button.displayName = 'Button';
```

The arrow function has no name, so React has no name to show in DevTools. That is why most of these calls have a `displayName` line after them. The React docs pass a named function instead: `forwardRef(function MyInput(props, ref) { … })`. React then has the name from the function, with no `displayName` line.

`components/download/step-result.tsx` calls `React.forwardRef(() => { … })`. The function takes no `ref`, and `steps.tsx` renders the steps without a `ref`. There, `forwardRef` has no effect when the app runs.

### `displayName`

React takes the name of a component from its function name. The React docs say: "Usually, you don't need to set it explicitly because it's inferred from the name of the function or class that defines the component." In a development build, the function name is intact.

In a production build, Vite minifies the code and renames the functions. In the built bundle, `StepSendRequest` is a function named `mu`. So the comment "or this name would be lost in production" is correct. But the only thing that is lost is the label in React DevTools when someone inspects the production site. We found no effect on what users see.

There are three cases where `displayName` does something:

1. **The component function has no name.** This is an arrow function passed to `forwardRef(…)`, `memo(…)` or a higher-order component. Without `displayName`, DevTools shows `ForwardRef`, `Memo` or `Anonymous`, in development too. The `react/display-name` rule of `eslint-plugin-react` reports this case.
2. **The name is different on purpose.** For example, `App.displayName = 'DownloadApp'` and `Steps.displayName = 'StepsWrapper'` make components easier to tell apart in DevTools. The React docs list this use.
3. **Code reads `displayName` when the app runs.** `components/download/step-summary.tsx` builds `stepNames = steps.map((step) => step.displayName)`. Then it checks `stepNames.includes("StepDataset")`, and the same for `StepVariable`, `StepVariableOptions`, `StepLocation`, `StepAdditionalDetails` and `StepSendRequest`. These are the six `StepComponent` components. The built bundle has `mu.displayName="StepSendRequest"` and `g.includes("StepSendRequest")`. A function component has no `displayName` unless the code sets it. Without these six assignments, `step.displayName` is `undefined` in every build, development included, and the summary sidebar does not show those sections.

### Return type annotation

- Kent C. Dodds: "I default to not specifying the return type (rely on inference) unless necessary." He also warns that a type like `React.ReactElement` or `React.ReactNode` can easily be too wide.
- Matt Pocock declares the return type of top-level functions, with one exception: "components which return JSX. No need to declare the return type of a component".
- The React TypeScript Cheatsheet shows the inferred form first, and calls the annotation optional.
- `React.ReactElement` is also narrower than what a component can return. It rejects `null`, a string or a number (Matt Pocock, "React.ReactNode vs JSX.Element vs React.ReactElement").

### Arrow function or `function` declaration

- The React docs write every component as a `function` declaration.
- Kent C. Dodds prefers `function` declarations, for their hoisting, and calls an arrow function "fine most of the time". He avoids the implicit return (`=> (…)`), because it leaves no place for variables or hooks.
- Airbnb's ESLint config sets `react/function-component-definition` to `function-declaration` or `function-expression` for named components. An arrow function is a lint error there.
- Matt Pocock writes components as arrow functions. The React TypeScript Cheatsheet starts with an arrow function.

None of them gives a technical reason that rules out the other form, and neither form is faster or safer at run time. In TypeScript, three differences are facts, not taste. They point in different directions:

- **Use before declaration.** A `const` arrow function has a temporal dead zone. TypeScript reports a use before its declaration at compile time (`TS2448: Block-scoped variable used before its declaration`), and at run time it throws a `ReferenceError`. A `function` declaration is hoisted to the top of its module (no global, never `undefined` the way a `var` was), so an early use compiles and runs. Kent C. Dodds counts hoisting as an advantage; a team that wants an early use to fail loudly counts it against `function`.
- **Reassignment.** Both are blocked. TypeScript rejects an assignment to a `function` declaration (`TS2630: Cannot assign to 'X' because it is a function`), and a `const` cannot be reassigned.
- **Generic components.** In a `.tsx` file, TypeScript reads `<T>(props: P) => …` as the start of a JSX tag (`TS17008`). A generic arrow function needs `<T,>` or `<T extends …>`. `function List<T>(props: ListProps<T>)` needs nothing. Today 2 components are generic (`components/download/ui/select-analyzed-field.tsx`, `components/ui/dropdown.tsx`), and both already use `<T extends …>`.

`export default function X` on one line, against a `const` and a separate `export default X`, is a convenience, not a technical difference.

Counts in `apps/src/` on 2026-11-28: 148 components are `const` arrow functions, 28 are `function` declarations.

The choice weighs two kinds of maintainability. A `const` arrow function matches most existing components, but a generic one needs a workaround that a reader has to recognize. A `function` declaration has one form for every component, generic or not, with no workaround, but the code mixes more as new components are added, because ADR-0002 keeps existing code as it is. This ADR picks the one rule with no workaround.

## Decision

1. **Do not annotate a component declaration with `React.FC`, `FC` or `FunctionComponent`.** Type the `props` parameter:

   ```tsx
   // Before
   const StepNavigation: React.FC<{ totalSteps: number }> = ({ totalSteps }) => {
   // After
   const StepNavigation = ({ totalSteps }: { totalSteps: number }) => {
   ```

   The six download steps keep their props check. Today it comes from `StepComponent`, an alias of `React.FC<StepComponentProps>`. Under ADR-0002, the six declarations and the alias stay as they are until a change works in them. When a change edits the alias, write it as a callable type, with no `React.FC`:

   ```ts
   export type StepComponent = {
   	(props: StepComponentProps): React.ReactNode;
   	displayName?: string;
   };
   ```

   It still rejects a step with the wrong props, and it keeps `displayName` in the type for as long as `step-summary.tsx` reads it. The six declarations keep `: StepComponent`, because that is the props check; it is no longer a `React.FC` annotation.

   This rule is about the declaration of a component. The type of a slot that holds any component (a prop, a map, a variable) is out of scope. The code uses `React.ComponentType<P>` for that, for example in `components/map-banners.tsx`.

2. **`forwardRef` is legacy: use it only when a component must receive a `ref`.** On React 18 there is no other way for a function component to receive `ref`. Never add it as boilerplate: `components/download/step-result.tsx` wraps a component that takes no `ref`. When a component needs it, in a new `forwardRef` call or in an existing one that a change works in, pass a named function:

   ```tsx
   const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
   	function Button(
   		{
   			className,
   			variant,
   			size,
   			asChild = false,
   			...props
   		},
   		ref,
   	) {
   		// …
   	},
   );
   ```

   It needs no `displayName` line. Do not add `forwardRef` to a component that does not use its `ref`.

3. **Do not add `displayName` to a component that has a function name.** Set it only in one of these cases:
   - The component function has no name (an arrow function passed to `forwardRef`, `memo` or a higher-order component).
   - The name shown in DevTools must be different from the function name, on purpose.
   - Code reads it when the app runs. Today, this is only the six download steps that `step-summary.tsx` reads. The assignment gets a comment that names the file that reads it, for example `// Read by step-summary.tsx. Do not remove.`

4. **A component declaration and its `displayName` line are one unit for ADR-0002.** A change that brings a component to this ADR changes both lines together, never one without the other. A change that works in a component can do this in passing. Another component in the same file, which the change does not work in, stays as it is.

5. **Do not copy the comment** "Explicit string literal, or this name would be lost in production." into new code.

6. **Do not annotate the return type of a component by default.** Let TypeScript infer it. Annotate it only when a type contract needs it, and say why in a comment. A type for a slot that holds components, like `StepComponent`, still says what a component returns: that is a type, not an annotation on a component.

7. **Write a new component as a `function` declaration, generic or not.** This is a project choice: the experts split, and neither form wins at run time. One form covers every new component with no workaround: a generic component is `function List<T>(props: ListProps<T>)`, never `<T,>` or `<T extends …>`. The costs are accepted: a use before declaration is not reported at compile time, and the code mixes more with the arrow functions it has. An existing arrow function stays as it is: converting it is not a reason to change code, even in a component that a change works in. The one exception is `forwardRef` on React 18, which stays a `const` with a named function inside (decision 2), until React 19 makes `ref` a normal prop.

   ```tsx
   export function ActionButtons(
   	props: ActionButtonsProps,
   ) {
   	const {
   		onToggleShare,
   		className,
   	} = props;

   	return (
   		<>
   			{/* ... */}
   		</>
   	);
   }
   ```

## Consequences

- A new component is a `function` declaration with a typed `props` parameter, no `React.FC`, no return type annotation and, in the normal case, no `displayName`. A generic one needs no workaround. If it needs a `ref`, it uses `forwardRef` with a named function.
- In a review, only the components that the change works in are checked against this ADR.
- Under `components/download/`, check the list in `step-summary.tsx` before you remove a `displayName`.
- `step-summary.tsx` depends on strings that must match `displayName` assignments in six other files. Nothing checks this link. A typo or a changed string makes a summary section disappear, with no error. Comparing the components themselves removes that dependency: `steps.includes(StepDataset)`. After that change, the six steps follow the normal `displayName` rule. This ADR does not make that change. Under ADR-0002 it is a separate proposal.
- When the apps move to React 19, `ref` becomes a normal prop and `forwardRef` is not needed. Each `forwardRef` call and its `displayName` line can then go, one component at a time, when a change works in it.
- No lint rule for now. `typescript-eslint` 8.21 is installed, and its `@typescript-eslint/no-restricted-types` rule can reject these types (list each form as written: `React.FC`, `FC`, `React.FunctionComponent`, `FunctionComponent`). But the rule checks whole files, and it would report the 69 existing occurrences that ADR-0002 says to leave, as an error or as a warning. Add it when it can run on the lines of a diff only, or when no occurrence is left. The `react/display-name` rule needs `eslint-plugin-react`, which is not installed.

## Sources

- React TypeScript Cheatsheet, Function Components: <https://react-typescript-cheatsheet.netlify.app/docs/basic/getting-started/function_components>
- Kent C. Dodds, How to write a React Component in TypeScript (2021): <https://kentcdodds.com/blog/how-to-write-a-react-component-in-typescript>
- Matt Pocock, Should You Declare Return Types?: <https://www.totaltypescript.com/should-you-declare-return-types>
- Matt Pocock, React.ReactNode vs JSX.Element vs React.ReactElement: <https://www.totaltypescript.com/jsx-element-vs-react-reactnode>
- React docs, Your First Component: <https://react.dev/learn/your-first-component>
- Airbnb ESLint config, React rules: <https://github.com/airbnb/javascript/blob/master/packages/eslint-config-airbnb/rules/react.js>
- Create React App, "Remove React.FC from Typescript template": <https://github.com/facebook/create-react-app/pull/8177>
- React docs, `forwardRef`: <https://react.dev/reference/react/forwardRef>
- React docs (legacy), `displayName`: <https://legacy.reactjs.org/docs/react-component.html#displayname>
- React 19 Upgrade Guide (removed `propTypes`, function component `defaultProps`, legacy context): <https://react.dev/blog/2024/04/25/react-19-upgrade-guide>
- `eslint-plugin-react`, `display-name` rule: <https://github.com/jsx-eslint/eslint-plugin-react/blob/master/docs/rules/display-name.md>
- `typescript-eslint`, `no-restricted-types` rule: <https://typescript-eslint.io/rules/no-restricted-types/>
