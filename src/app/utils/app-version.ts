import packageJson from '../../../package.json';

/**
 * Version del build leida de package.json en tiempo de build.
 * El workflow Release actualiza package.json.version antes de construir la
 * imagen, por lo que coincide con el tag vX.Y.Z desplegado.
 */
export const APP_VERSION: string = packageJson.version;
