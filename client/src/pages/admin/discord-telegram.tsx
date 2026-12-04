import { SessionProvider } from '@client/modules/Course/contexts';
import { DiscordAdminPage } from '@client/modules/DiscordAdmin';

export default function AdminDiscordTelegramRoute() {
  return (
    <SessionProvider adminOnly>
      <DiscordAdminPage />
    </SessionProvider>
  );
}
