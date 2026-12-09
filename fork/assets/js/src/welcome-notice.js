/* global forkData, jQuery */

import { installPlugin, activatePlugin } from './common/plugin-install';

function handleWelcomeNotice( $ ) {
	const {
		activating,
		installing,
		done,
		activationUrl,
		ajaxUrl,
		nonce,
		otterRefNonce,
		otterStatus,
	} = forkData;

	const installBtn = $( '.fork-welcome-notice #fork-install-otter' );
	const dismissBtn = $( '.fork-welcome-notice .notice-dismiss' );
	const notice = $( '.fork-welcome-notice' );
	const installText = installBtn.find( '.text' );
	const installSpinner = installBtn.find( '.dashicons' );
	const initialText = installText.text();
	let otterInstalled = otterStatus === 'installed';

	const hideAndRemoveNotice = () => {
		notice.fadeTo( 100, 0, () => {
			notice.slideUp( 100, () => {
				notice.remove();
			} );
		} );
	};

	const activateOtter = async () => {
		installText.text( activating );
		const activation = await activatePlugin( activationUrl );
		if ( ! activation.success ) {
			return false;
		}

		const reference = await $.post( ajaxUrl, {
			nonce: otterRefNonce,
			action: 'fork_set_otter_ref',
		} );
		if ( reference?.success !== true ) {
			return false;
		}

		installSpinner.removeClass( 'dashicons-update' );
		installSpinner.addClass( 'dashicons-yes' );
		installText.text( done );
		setTimeout( hideAndRemoveNotice, 1500 );
		return true;
	};

	$( installBtn ).on( 'click', async () => {
		installSpinner.removeClass( 'hidden' );
		installBtn.prop( 'disabled', true );

		let succeeded = false;
		try {
			if ( ! otterInstalled ) {
				installText.text( installing );
				const installation = await installPlugin( 'otter-blocks' );
				if ( ! installation.success ) {
					return;
				}
				otterInstalled = true;
			}

			succeeded = await activateOtter();
		} catch {
			return;
		} finally {
			if ( ! succeeded ) {
				installSpinner.addClass( 'hidden' );
				installText.text( initialText );
				installBtn.prop( 'disabled', false );
			}
		}
	} );

	$( dismissBtn ).on( 'click', () => {
		$.post( ajaxUrl, {
			nonce,
			action: 'fork_dismiss_welcome_notice',
		} ).done( hideAndRemoveNotice );
	} );
}

document.addEventListener( 'DOMContentLoaded', () => {
	handleWelcomeNotice( jQuery );
} );
