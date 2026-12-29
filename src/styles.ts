import { css } from 'lit';

export default css`
	:host {
		display: flex;
		flex: 1;
		flex-direction: column;

		--headline-font-size: 22px;
		--caption-font-size: 13px;

		--inactive-background-color: inherit;
		--orange-level-background-color: #ee5a24;
		--yellow-level-background-color: var(--warning-color, #ffa600);

		/* Swiper sets this on :root, which never matches inside a shadow root */
		--swiper-theme-color: var(--primary-color);
	}

	:host([hidden]) {
		display: none;
	}

	ha-card {
		flex-direction: column;
		flex: 1;
		position: relative;
		padding: 0px;
		overflow: hidden;
		transition: all 0.3s ease-out 0s;
		/* --text-color is the deprecated name */
		color: var(--inactive-text-color, var(--text-color, inherit));
	}

	a {
		color: var(--secondary-text-color);
	}

	.container {
		background: var(--card-background-color);
		cursor: pointer;
		overflow: hidden;
		position: relative;
	}

	.content {
		display: flex;
		padding: 36px 28px;
		justify-content: center;
	}

	.main-icon {
		--mdc-icon-size: 50px;
		height: 50px;
		flex: 0;
	}

	.headline {
		flex: 1;
		font-size: var(--headline-font-size);
		line-height: normal;
		margin: auto;
		margin-left: 18px;
		text-align: center;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}

	.caption {
		top: 0;
		right: 0;
		position: absolute;
		display: flex;
		align-items: center;
		margin: 10px 12px;
		font-size: var(--caption-font-size);
		line-height: normal;
	}

	.caption-icon {
		--mdc-icon-size: 19px;
		height: 19px;
		flex: 0;
		margin-left: 5px;
	}

	.headline-narrow,
	.headline-verynarrow {
		display: none;
	}

	.event-red {
		/* --red-level-color is the deprecated name */
		background-color: var(
			--red-level-background-color,
			var(--red-level-color, var(--error-color, #db4437))
		);
	}

	.event-orange {
		background-color: var(--orange-level-background-color);
	}

	.event-yellow {
		background-color: var(--yellow-level-background-color);
	}

	.event-red,
	.event-orange,
	.event-yellow {
		/* --text-color-active is the deprecated name */
		color: var(--active-text-color, var(--text-color-active, white));
	}

	.event-none {
		background-color: var(--inactive-background-color);
	}

	.swiper {
		--swiper-pagination-bullet-size: 5px;
		--swiper-pagination-bullet-inactive-color: #dfdfdf;
		--swiper-pagination-color: #ffffff;
	}
`;
