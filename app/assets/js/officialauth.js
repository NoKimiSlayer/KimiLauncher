/**
 * Kimi Launcher: login con el client ID del launcher oficial de Minecraft.
 *
 * Helios trae el login de una app propia de Azure (login.microsoftonline.com, scope
 * XboxLive.signin), que exige que Microsoft apruebe la app. El ID del launcher oficial usa el
 * flujo de Live (login.live.com, scope MBI_SSL), así que aquí están sus URLs y el reemplazo de
 * los dos pasos de helios-core que cambian: pedir el token y entrar a Xbox Live. El resto
 * (XSTS, token de Minecraft, perfil) es igual.
 *
 * Ver docs/launcher/01-LOGIN_MICROSOFT.md en el repo del mod.
 */

const CLIENT_ID = '00000000402b5328'
const SCOPE = 'service::user.auth.xboxlive.com::MBI_SSL'
const REDIRECT_URI = 'https://login.live.com/oauth20_desktop.srf'
const TOKEN_ENDPOINT = 'https://login.live.com/oauth20_token.srf'

exports.CLIENT_ID = CLIENT_ID

/** Página de inicio de sesión. */
exports.AUTHORIZE_URL = 'https://login.live.com/oauth20_authorize.srf'
    + `?client_id=${CLIENT_ID}`
    + '&response_type=code'
    + `&scope=${encodeURIComponent(SCOPE)}`
    + `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}`
    + '&prompt=select_account'

/** Al terminar el login, Microsoft redirige aquí con ?code=... */
exports.REDIRECT_URI_PREFIX = REDIRECT_URI + '?'

/** Cierre de sesión: al terminar, redirige a REDIRECT_URI. */
exports.LOGOUT_URL = 'https://login.live.com/oauth20_logout.srf'
    + `?client_id=${CLIENT_ID}`
    + `&redirect_uri=${encodeURIComponent(REDIRECT_URI)}`
exports.LOGOUT_DONE_PREFIX = REDIRECT_URI

/**
 * Reemplaza en helios-core los pasos del login que cambian con el ID oficial. Se llama una vez,
 * antes de usar MicrosoftAuth (lo hace authmanager.js).
 */
exports.patchMicrosoftAuth = function () {
    const got = require('got')
    const { MicrosoftAuth } = require('helios-core/microsoft')
    const { RestResponseStatus } = require('helios-core/common')

    MicrosoftAuth.TOKEN_ENDPOINT = TOKEN_ENDPOINT

    MicrosoftAuth.getAccessToken = async function (code, refresh, clientId) {
        try {
            const form = {
                client_id: clientId,
                scope: SCOPE,
                redirect_uri: REDIRECT_URI,
                ...(refresh
                    ? { refresh_token: code, grant_type: 'refresh_token' }
                    : { code: code, grant_type: 'authorization_code' })
            }
            const res = await got.post(TOKEN_ENDPOINT, { form, responseType: 'json' })
            return { data: res.body, responseStatus: RestResponseStatus.SUCCESS }
        } catch (error) {
            return MicrosoftAuth.handleGotError(`Get ${refresh ? 'Refresh' : 'Auth'} Token`, error, () => null)
        }
    }

    // Con MBI_SSL el ticket va sin el prefijo "d=" que usan las apps de Azure.
    MicrosoftAuth.getXBLToken = async function (accessToken) {
        try {
            const res = await got.post(MicrosoftAuth.XBL_AUTH_ENDPOINT, {
                json: {
                    Properties: {
                        AuthMethod: 'RPS',
                        SiteName: 'user.auth.xboxlive.com',
                        RpsTicket: accessToken
                    },
                    RelyingParty: 'http://auth.xboxlive.com',
                    TokenType: 'JWT'
                },
                headers: MicrosoftAuth.STANDARD_HEADERS,
                responseType: 'json'
            })
            return { data: res.body, responseStatus: RestResponseStatus.SUCCESS }
        } catch (error) {
            return MicrosoftAuth.handleGotError('Get XBL Token', error, () => null)
        }
    }
}
