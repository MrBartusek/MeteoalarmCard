import type { HomeAssistant } from 'custom-card-helpers';
import INTEGRATIONS from '../src/integrations/integrations';
import { MeteoalarmAlert, MeteoalarmIntegration } from '../src/types';
import { Fixture, FixtureEntity, LoadedFixture } from './types';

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

	public static async collectAlerts(
		integration: MeteoalarmIntegration,
		entities: FixtureEntity[],
	): Promise<MeteoalarmAlert[]> {
		const alerts: MeteoalarmAlert[] = [];
		for (const entity of entities.filter((e) => integration.alertActive(e))) {
			const fetched = await integration.fetchAlerts?.(this.mockHass(entity), entity);
			alerts.push(...(fetched?.length ? fetched : [integration.getAlerts(entity)].flat()));
		}
		return alerts;
	}

	// Without warnings in the fixture it acts as a Home Assistant without the action
	private static mockHass(entity: FixtureEntity): HomeAssistant {
		return {
			services: entity.warnings ? { meteoalarm: { get_warnings: {} } } : {},
			callWS: async ({ type }: { type: string }) =>
				type == 'call_service'
					? { response: { warnings: entity.warnings } }
					: { config_entry_id: 'entry_id' },
		} as unknown as HomeAssistant;
	}
}
