import { HomeAssistant } from 'custom-card-helpers';
import INTEGRATIONS from '../src/integrations/integrations';
import { MeteoalarmAlert, MeteoalarmIntegration } from '../src/types';
import { Fixture, FixtureEntity, FixtureRelatedEntity, LoadedFixture } from './types';

export class TestUtils {
	public static loadFixtures(): LoadedFixture[] {
		const modules = import.meta.glob<Fixture>('./fixtures/*/*.json', {
			eager: true,
			import: 'default',
		});

		return Object.entries(modules).map(([path, fixture]) => {
			const [integrationKey, file] = path.split('/').slice(-2);
			return { integrationKey, name: file.replace('.json', ''), fixture };
		});
	}

	public static getIntegration(key: string): MeteoalarmIntegration {
		const integration = INTEGRATIONS.map((i) => new i()).find((i) => i.metadata.key == key);
		if (integration == undefined) {
			throw new Error(
				`Unknown integration "${key}", the fixture directory has to match a metadata key`,
			);
		}
		return integration;
	}

	/**
	 * Builds the part of the hass object the card hands to the integrations: the states of
	 * the fixture entities and the entity registry entries of the entities that declare one
	 */
	public static buildHass(fixture: Fixture): HomeAssistant {
		const states: { [entity_id: string]: FixtureEntity | FixtureRelatedEntity } = {};
		const entities: { [entity_id: string]: { [key: string]: unknown } } = {};

		const fixtureEntities: (FixtureEntity | FixtureRelatedEntity)[] = [
			...fixture.entities,
			...(fixture.related_entities ?? []),
		];

		for (const entity of fixtureEntities) {
			states[entity.entity_id] = entity;
			if (entity.translation_key) {
				entities[entity.entity_id] = {
					entity_id: entity.entity_id,
					device_id: entity.device_id,
					translation_key: entity.translation_key,
				};
			}
		}

		return { states, entities } as unknown as HomeAssistant;
	}

	public static collectAlerts(
		integration: MeteoalarmIntegration,
		entities: FixtureEntity[],
		hass?: HomeAssistant,
	): MeteoalarmAlert[] {
		return entities
			.filter((entity) => integration.alertActive(entity))
			.flatMap((entity) => integration.getAlerts(entity, hass));
	}
}
