# Exemplo de calibração: do Gherkin ao teste Playwright

Exemplo ilustrativo de como traduzir um cenário Gherkin declarativo para Page Object + Spec em Playwright e TypeScript, mantendo separação de responsabilidades. **Sempre adapte os caminhos, imports, fixtures e helpers de massa à arquitetura real do repositório aberto.**

## Cenário Gherkin

**Funcionalidade:** Cadastro de produtos

**Contexto:**
**Dado** que estou autenticado na área administrativa

**Cenário:** Cadastrar produto com código duplicado
**Dado** que já existe um produto cadastrado com o código "PRD-DUP01"
**Quando** eu tento cadastrar um novo produto com o código "PRD-DUP01"
**Então** o sistema informa que já existe um produto com este código

## Page Object (exemplo genérico)

```ts
import { Locator, Page } from '@playwright/test'

export interface ProductInput {
  code: string
  name: string
  category: string
  price: string
}

export class ProductFormPage {
  readonly page: Page
  readonly heading: Locator
  readonly alertMessage: Locator

  constructor(page: Page) {
    this.page = page
    this.heading = page.getByRole('heading', { name: 'Novo produto' })
    this.alertMessage = page.getByRole('alert')
  }

  async goto() {
    await this.page.goto('/admin/products/new')
  }

  async submit(product: ProductInput) {
    await this.page.getByLabel('Código').fill(product.code)
    await this.page.getByLabel('Nome').fill(product.name)
    await this.page.getByLabel('Categoria').selectOption(product.category)
    await this.page.getByLabel('Preço').fill(product.price)
    await this.page.getByRole('button', { name: 'Salvar' }).click()
  }
}
```

## Spec (exemplo genérico com fixture de projeto)

```ts
import { test, expect } from '../../support'
import { cleanAndInsertProduct } from '../../support/db'

test.describe('Cadastro de produtos', () => {
  test.beforeEach(async ({ app }) => {
    await app.admin.loginPage.goto()
    await app.admin.loginPage.login('admin@example.com', 'secret')
  })

  test('Cadastrar produto com código duplicado', async ({ app }) => {
    const product = {
      code: 'PRD-DUP01',
      name: 'Câmera de Inspeção',
      category: 'equipamentos',
      price: '1200.00',
    }

    await cleanAndInsertProduct(product)

    await app.admin.productFormPage.goto()
    await app.admin.productFormPage.submit(product)

    await expect(app.admin.productFormPage.alertMessage).toHaveText(
      'Já existe um produto com este código.'
    )
  })
})
```

## O que observar neste exemplo

- **Título do teste** idêntico ao nome do cenário Gherkin.
- **Contexto** no `test.beforeEach`.
- **Dado** preparado via helper de dados do projeto com ID exclusivo.
- **Quando** encapsulado no Page Object, sem `expect` dentro do Page Object.
- **Então** verificado no spec com asserção auto-waiting (`toHaveText`).
- **Locators** na prioridade `getByRole` → `getByLabel` → `getByPlaceholder` → `getByTestId`, sem `waitForTimeout` e com navegação relativa (`/admin/products/new`).
- Se o repositório atual **não** usa fixture `app` ou banco direto, adapte os imports e a preparação de dados exatamente ao padrão já usado no projeto.
