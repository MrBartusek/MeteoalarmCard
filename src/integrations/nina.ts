import { HomeAssistant } from 'custom-card-helpers';
import type { HassEntity } from 'home-assistant-js-websocket';
import {
	MeteoalarmAlert,
	MeteoalarmEventType,
	MeteoalarmIntegration,
	MeteoalarmIntegrationEntityType,
	MeteoalarmIntegrationMetadata,
	MeteoalarmLevelType,
} from '../types';
import { Utils } from '../utils';

type NinaEntity = HassEntity & {
	attributes: {
		headline?: string;
		severity?: string;
	};
};

/**
 * The part of the entity registry entry the card needs. `hass.entities` is
 * loaded by the Home Assistant frontend but is missing from the type
 */
type EntityRegistryEntry = {
	entity_id: string;
	device_id?: string;
	translation_key?: string;
};

type HassWithEntityRegistry = HomeAssistant & {
	entities?: Record<string, EntityRegistryEntry>;
};

/**
 * Severity sensors publish their state in lowercase, the binary sensor
 * attributes of Home Assistant before 2026.11 used the capitalized form
 */
const SEVERITY_STATES: { [key: string]: string } = {
	extreme: 'Extreme',
	severe: 'Severe',
	moderate: 'Moderate',
	minor: 'Minor',
	unknown: 'Unknown',
};

export default class NINA implements MeteoalarmIntegration {
	public get metadata(): MeteoalarmIntegrationMetadata {
		return {
			key: 'nina',
			name: 'NINA',
			type: MeteoalarmIntegrationEntityType.Slots,
			returnHeadline: true,
			returnMultipleAlerts: true,
			entitiesCount: 0,
			monitoredConditions: [MeteoalarmEventType.Unknown],
		};
	}

	public supports(entity: NinaEntity): boolean {
		// Nina doesn't really provide a good way of verification
		return ['on', 'off'].includes(entity.state);
	}

	public alertActive(entity: NinaEntity): boolean {
		return entity.state == 'on';
	}

	public getAlerts(entity: NinaEntity, hass?: HomeAssistant): MeteoalarmAlert[] {
		// Since Home Assistant 2026.11 the warning details are no longer attributes of the
		// binary sensor, every detail is a separate entity of the same device
		const headline = entity.attributes.headline ?? this.getRelatedState(entity, hass, 'headline');

		return [
			{
				event: MeteoalarmEventType.Unknown,
				headline: headline,
				level: Utils.getLevelBySeverity(this.getSeverity(entity, hass), {
					Moderate: MeteoalarmLevelType.Orange,
				}),
			},
		];
	}

	private getSeverity(entity: NinaEntity, hass?: HomeAssistant): string {
		if (entity.attributes.severity) {
			return entity.attributes.severity;
		}

		const severity = this.getRelatedState(entity, hass, 'severity');
		return SEVERITY_STATES[severity?.toLowerCase() ?? ''] ?? 'Unknown';
	}

	/**
	 * Returns the state of the sensor of the same device published under the
	 * given translation key, the NINA integration splits a warning into the
	 * binary sensor and the `severity` and `headline` sensors
	 */
	private getRelatedState(
		entity: NinaEntity,
		hass: HomeAssistant | undefined,
		translationKey: string,
	): string | undefined {
		const registry = (hass as HassWithEntityRegistry | undefined)?.entities;
		const deviceId = registry?.[entity.entity_id]?.device_id;
		if (registry == undefined || deviceId == undefined || hass == undefined) {
			return undefined;
		}

		const candidates = Object.values(registry).filter(
			(entry) => entry.device_id === deviceId && entry.translation_key === translationKey,
		);

		// A device holds one warning per slot, so the device alone does not tell which
		// sensor belongs to this warning. Home Assistant derives the entity id of the
		// sensors from the one of the warning, the sensor continues it
		const objectId = entity.entity_id.split('.')[1];
		const related =
			candidates.find((entry) => entry.entity_id.split('.')[1].startsWith(`${objectId}_`)) ??
			(candidates.length == 1 ? candidates[0] : undefined);
		if (related == undefined) {
			return undefined;
		}

		const state = hass.states[related.entity_id]?.state;
		if (state == undefined || ['unknown', 'unavailable'].includes(state)) {
			return undefined;
		}

		return state;
	}
}
