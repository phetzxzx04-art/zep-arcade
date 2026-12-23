import { DiscordSDK } from '@discord/embedded-app-sdk';
export const ready = id => new DiscordSDK(id).ready();
