import { InteractionResponseFlags, InteractionResponseType, MessageComponentTypes } from 'discord-interactions';
import { JsonResponse } from '../utils/client';
import { ClientError, MessageComponent } from '../utils/discord';
import { ButtonStyle, ComponentType } from 'discord-api-types/v10';
import { Xbox } from '../utils/xbox';

/**
 * # Xbox Store Command
 * Fetch Xbox Marketplace titles
 *
 * Usage: /xbox store title:<title>
 */


//-----------------------------------------------------------------------------
// Purpose: Retrieve the English product description
//-----------------------------------------------------------------------------
function GetEnglishDescription(product) {
	const localizations = product.localizations ?? [];

	const englishLocalization =
		localizations.find(locale => locale.locale?.toLowerCase() === 'en-gb') ??
		localizations.find(locale => locale.locale?.toLowerCase() === 'en-us') ??
		localizations.find(locale => locale.locale?.toLowerCase().startsWith('en-'));

	return (
		englishLocalization?.full_description ??
		englishLocalization?.reduced_description ??
		product.full_description ??
		product.description ??
		product.reduced_description ??
		null
	);
}



export default async function (interaction, env, ctx) {
	// Get the selected title ID from /xbox store title
  
	//const storeOptions = interaction.data.options?.find((option) => option.name === 'store')?.options;
	//const titleId = storeOptions?.find((option) => option.name === 'title')?.value;

  const titleId = interaction.data.options[0].value;

	if (!titleId) {
		return new ClientError({
			title: 'Missing Title',
			message: 'Please select an Xbox game or application.',
			json: interaction.data,
		}).ShowModal();
	}

	let _game_info = await new Xbox().GetGameFromTitleID(titleId);

	if (!_game_info) {
		return new ClientError({
			title: 'Error',
			message: `Unable to resolve this title's game information.`,
			json: interaction.data,
		}).ShowModal();
	}

	if (!_game_info.bing_id) {
		return new JsonResponse({
			type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
			data: {
				allowed_mentions: { parse: [] },
				flags: InteractionResponseFlags.IS_COMPONENTS_V2,

				components: [
					{
						type: MessageComponentTypes.CONTAINER,
						components: [
							MessageComponent.Text(`**GAME INFO**`, -1),

							MessageComponent.Text(`${_game_info.name}`, 2),
							MessageComponent.Text(`-# Title ID: **${_game_info.title_id}**`),
						],
					},
				],
			},
		});
	}

	let _product_info = await new Xbox().GetMarketplaceProduct(_game_info.bing_id);
	let _product_addons = await new Xbox().GetMarketplaceProductAddons(_game_info.bing_id);

  const _english_description = GetEnglishDescription(_product_info);

	return new JsonResponse({
		type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
		data: {
			allowed_mentions: { parse: [] },
			flags: InteractionResponseFlags.IS_COMPONENTS_V2,

			components: [
				{
					type: MessageComponentTypes.CONTAINER,
					components: [
						MessageComponent.Text(`**GAME INFO**`, -1),
						...(_game_info
							? [
									MessageComponent.Media(`http://download.xbox.com/content/images/${_game_info.bing_id}/banner.png`, {
										description: `Game banner for '${_game_info.name}'`,
									}),
								]
							: []),

						{
							type: MessageComponentTypes.SECTION,
							components: [
								MessageComponent.Text(`[${_game_info.name}](https://dbox.tools/marketplace/products/${_game_info.bing_id})`, 2),
								MessageComponent.Text(
									`-# Release Date: **<t:${new Date(_product_info.global_original_release_date).getTime() / 1000}:d>**\n-# Title ID: **${_product_info.title_id}**\n-# Developer: **${_product_info.developer_name}**\n-# Publisher: **${_product_info.publisher_name}**`,
								),
							],
							accessory: {
								type: ComponentType.Thumbnail,
								media: {
									url: `http://download.xbox.com/content/images/${_game_info.bing_id}/tile.png`,
								},
							},
						},

            // ...(_english_description
						// 	? [
						// 			MessageComponent.Seperator(),
						// 			{
						// 				type: 24, // ComponentType.COLLAPSIBLE
						// 				items: [
						// 					{
						// 						label: `Description`,
						// 						description: null,
						// 						expanded: false,
						// 						components: [
						// 							MessageComponent.Text(
						// 								`${_english_description}`,
						// 								0,
						// 							),
						// 						],
						// 					},
						// 				],
						// 			},
						// 		]
						// 	: []),

						...(_product_addons && _product_addons.length > 0
							? [
                  MessageComponent.Seperator(),
									{
										type: 24, // ComponentType.COLLAPSIBLE
										items: [
											{
												label: `DLC PACKS (${_product_addons.length})`,
												description: null,
												expanded: false,
												components: [
													MessageComponent.Text(
														`${_product_addons
															.slice(0, 15)
															.map((a) => `- [${a.default_title}](https://dbox.tools/marketplace/products/${a.product_id})`)
															.join('\n')}`,
														0,
													),
												],
											},
										],
									},
								]
							: []),
					],
				},

				{
					type: MessageComponentTypes.ACTION_ROW,
					components: [
						{
							type: MessageComponentTypes.BUTTON,
							style: ButtonStyle.Link,
							label: 'See More Information',
							url: `https://dbox.tools/marketplace/products/${_game_info.bing_id}`,
						},
					],
				},
			],
		},
	});
}
