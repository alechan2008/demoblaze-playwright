import { writeFile } from 'node:fs/promises';

import { test, expect } from '../../fixtures/test';
import type { CatalogProductInfo } from '../../utils/products';

type CatalogPageExport = Readonly<{
  pageNumber: number;
  products: readonly CatalogProductInfo[];
}>;

test(
  'should export product data from the first two catalog pages',
  { tag: '@regression' },
  async ({ homePage }, testInfo) => {
    let firstCatalogPageProducts: CatalogProductInfo[] = [];
    let secondCatalogPageProducts: CatalogProductInfo[] = [];

    await test.step('Read visible products from the first catalog page', async () => {
      await homePage.open();

      firstCatalogPageProducts = await homePage.readVisibleCatalogProducts();
      expect(firstCatalogPageProducts.length).toBeGreaterThan(0);
    });

    await test.step('Navigate to the second catalog page and read its products', async () => {
      await homePage.openNextCatalogPage();

      secondCatalogPageProducts = await homePage.readVisibleCatalogProducts();
      expect(secondCatalogPageProducts.length).toBeGreaterThan(0);
    });

    await test.step('Generate a text file with the collected catalog data', async () => {
      const exportPages: CatalogPageExport[] = [
        { pageNumber: 1, products: firstCatalogPageProducts },
        { pageNumber: 2, products: secondCatalogPageProducts },
      ];

      const fileContent = buildCatalogExportFileContent(exportPages);
      const outputFilePath = testInfo.outputPath('catalog-first-two-pages.txt');

      await writeFile(outputFilePath, fileContent, 'utf-8');

      await testInfo.attach('catalog-first-two-pages', {
        path: outputFilePath,
        contentType: 'text/plain',
      });
    });
  },
);

function buildCatalogExportFileContent(
  pages: readonly CatalogPageExport[],
): string {
  const lines: string[] = [
    'Demoblaze Product Export',
    'Source: First two catalog pages',
    '',
  ];

  for (const page of pages) {
    lines.push(`Page ${page.pageNumber}`);
    lines.push('='.repeat(`Page ${page.pageNumber}`.length));

    page.products.forEach((product, index) => {
      lines.push(`${index + 1}. Name: ${product.name}`);
      lines.push(`   Price: ${product.price}`);
      lines.push(`   Link: ${product.url}`);
      lines.push('');
    });
  }

  return lines.join('\n').trimEnd();
}