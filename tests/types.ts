import type { HassEntity } from 'home-assistant-js-websocket';
import { MeteoalarmAlertKind, MeteoalarmEventType, MeteoalarmLevelType } from '../src/types';

/**
 * Entity registry fields the integrations can use to find related entities
 */
export type FixtureEntityRegistry = {
	device_id?: string;
	translation_key?: string;
};

export type FixtureEntity = HassEntity &
	FixtureEntityRegistry & {
		active: boolean;
	};

/**
 * Entity that exists in Home Assistant but is not passed to the card, for example
 * the NINA severity sensor of a warning binary sensor
 */
export type FixtureRelatedEntity = HassEntity & FixtureEntityRegistry;

export interface FixtureAlert {
	event: MeteoalarmEventType;
	level: MeteoalarmLevelType;
	headline?: string;
	kind?: MeteoalarmAlertKind;
}

export interface Fixture {
	description: string;
	entities: FixtureEntity[];
	related_entities?: FixtureRelatedEntity[];
	expected: FixtureAlert[];
}

export interface LoadedFixture {
	integrationKey: string;
	name: string;
	fixture: Fixture;
}
