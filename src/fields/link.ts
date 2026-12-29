import type { Field } from "payload";

/** True for a site path (/contact), a web address (https://...), an email link or a phone link. */
export function isValidHref(value: string): boolean {
	return /^(\/(?!\/)|https:\/\/|mailto:|tel:)/.test(value.trim());
}

/** A button: a label and the address it opens. */
export function linkFields({ required }: { required: boolean }): Field[] {
	return [
		{
			type: "row",
			fields: [
				{
					name: "label",
					type: "text",
					label: "Button text",
					required,
					admin: { width: "50%", description: "For example: Get a quote." },
				},
				{
					name: "href",
					type: "text",
					label: "Button link",
					required,
					admin: { width: "50%", description: "A page on this site (/contact), a web address (https://...), mailto: or tel:." },
					validate: (value: unknown) => {
						if (!value) return required ? "Enter a link." : true;
						return typeof value === "string" && isValidHref(value)
							? true
							: "Start the link with /, https://, mailto: or tel:.";
					},
				},
			],
		},
	];
}
