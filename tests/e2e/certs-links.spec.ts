import { test, expect } from './base';
import { content } from './data';

type Cert = {
  name: string;
  credlyBadgeId?: string;
  verifyUrl: string | null;
  credentialId?: string;
};
const certs = content.certifications.items as Cert[];

test('every certification renders a table row; Credly ones have a loaded badge image', async ({
  page,
}) => {
  await page.goto('/#certifications');
  const rows = page.locator('table.cert-table tbody tr');
  await expect(rows).toHaveCount(certs.length);
  await expect(page.locator('table.cert-table thead th')).toHaveCount(5);
  for (const c of certs) {
    const card = rows.filter({ hasText: c.name });
    await expect(card).toHaveCount(1);
    if (c.credlyBadgeId) {
      const img = card.locator('img.cert__badge');
      await expect(img).toHaveCount(1);
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
    }
  }
});

test('Verify links open safely; credential id is shown when there is no link', async ({ page }) => {
  await page.goto('/#certifications');
  for (const c of certs) {
    const card = page.locator('table.cert-table tbody tr').filter({ hasText: c.name });
    const verify = card.getByRole('link', { name: 'Verify' });
    if (c.verifyUrl) {
      await expect(verify).toHaveAttribute('href', c.verifyUrl);
      await expect(verify).toHaveAttribute('target', '_blank');
      await expect(verify).toHaveAttribute('rel', /noopener/);
      await expect(verify).toHaveAttribute('rel', /noreferrer/);
    } else {
      await expect(verify).toHaveCount(0);
      await expect(card).toContainText(`Credential ID: ${c.credentialId}`);
    }
  }
});

test('the page makes no third-party requests', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (!['localhost', '127.0.0.1'].includes(u.hostname) && u.protocol.startsWith('http')) {
      external.push(r.url());
    }
  });
  await page.goto('/#certifications');
  await page.waitForLoadState('networkidle');
  expect(external).toEqual([]);
});

test('external links open in a new tab with noopener noreferrer; email is a mailto', async ({
  page,
}) => {
  await page.goto('/#links');
  const links = page.locator('.tab--links a[href^="http"]');
  const external = (content.links.items as { url: string }[]).filter((l) =>
    l.url.startsWith('http'),
  );
  await expect(links).toHaveCount(external.length);
  for (const a of await links.all()) {
    await expect(a).toHaveAttribute('target', '_blank');
    await expect(a).toHaveAttribute('rel', 'noopener noreferrer');
  }
  const mail = content.links.items.find((l: { id: string }) => l.id === 'email').url;
  await expect(page.locator(`#contact a[href="${mail}"]`)).toBeVisible();
});

test('Contact shows the address, offers a mail button and copies it on request', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#links/contact');
  const address = (content.links.items as { id: string; url: string }[])
    .find((l) => l.id === 'email')!
    .url.replace('mailto:', '');
  const contact = page.locator('#contact');
  await expect(contact.getByText(address, { exact: true })).toBeVisible();
  await expect(contact.getByRole('link', { name: content.ui.labels.sendEmail })).toHaveAttribute(
    'href',
    `mailto:${address}`,
  );
  await contact.getByRole('button', { name: content.ui.labels.copyEmail }).click();
  await expect(contact.getByRole('status')).toHaveText(content.ui.labels.copied);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(address);
  await expect(contact.locator('.copy-status')).toBeHidden({ timeout: 5000 });
});

test('the CV link and the open-book hotspot both download the resume file', async ({ page }) => {
  const file = content.links.resume.file as string;
  const name = file.split('/').pop()!;

  await page.goto('/#links');
  const [d1] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('resume-link').click(),
  ]);
  expect(d1.suggestedFilename()).toBe(name);

  await page.goto('/');
  const [d2] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('[data-hotspot="open-book"]').click(),
  ]);
  expect(d2.suggestedFilename()).toBe(name);
});
