// The two menu calls that files below the menu need (settings rows, research, builder, cards). They call `nav`
// instead of importing menu.ts, which imports them: that keeps the imports free of cycles. menu.ts fills it in.

/** buildMenu: draw the start menu again after a choice; showMenu: leave whatever is on screen for the menu */
export const nav: { buildMenu: () => void; showMenu: () => void } = { buildMenu() {}, showMenu() {} };
