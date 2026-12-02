import { expect, test } from '@playwright/test'
import { simularApi } from './apiSimulada'

async function fazerLogin(page, usuario = 'ana', senha = 'SenhaForte@2026') {
  await page.goto('/login')
  await page.getByTestId('input-usuario').fill(usuario)
  await page.getByTestId('input-senha').fill(senha)
  await page.getByTestId('botao-entrar').click()
}

async function abrirMenuSeCelular(page) {
  const botaoMenu = page.getByTestId('botao-menu')
  if (await botaoMenu.isVisible()) await botaoMenu.click()
}

test.beforeEach(async ({ page }) => {
  await simularApi(page)
})

test('redireciona para o login quando não está autenticado', async ({ page }) => {
  await page.goto('/favoritos')
  await expect(page).toHaveURL(/\/login$/)
})

test('valida campos obrigatórios no login', async ({ page }) => {
  await page.goto('/login')
  await page.getByTestId('botao-entrar').click()
  await expect(page.getByText('Informe o usuário ou e-mail.')).toBeVisible()
  await expect(page.getByText('Informe a senha.')).toBeVisible()
})

test('mostra erro com credenciais inválidas', async ({ page }) => {
  await fazerLogin(page, 'ana', 'senha-errada')
  await expect(page.getByTestId('alerta')).toHaveText('Usuário/e-mail ou senha inválidos.')
  await expect(page).toHaveURL(/\/login$/)
})

test('cadastro valida as senhas e permite entrar com a nova conta', async ({ page }) => {
  await page.goto('/login')
  await page.getByTestId('link-cadastro').click()

  await page.getByTestId('input-nome').fill('carla')
  await page.getByTestId('input-email').fill('carla@email.com')
  await page.getByTestId('input-senha').fill('SenhaForte@2026')
  await page.getByTestId('input-confirmacao').fill('outraSenha123')
  await page.getByTestId('botao-cadastrar').click()
  await expect(page.getByText('As senhas não conferem.')).toBeVisible()

  await page.getByTestId('input-confirmacao').fill('SenhaForte@2026')
  await page.getByTestId('botao-cadastrar').click()
  await expect(page.getByText(/Cadastro realizado com sucesso/)).toBeVisible()
  await expect(page).toHaveURL(/\/login\?cadastrado=1$/)

  await fazerLogin(page, 'carla@email.com')
  await expect(page).toHaveURL(/\/filmes$/)
})

test('fluxo completo: login, favoritar, ver favoritos, remover e logout', async ({ page }) => {
  await fazerLogin(page)
  await expect(page).toHaveURL(/\/filmes$/)
  await expect(page.getByTestId('filme-card')).toHaveCount(3)

  const cardMatrix = page.getByTestId('filme-card').filter({ hasText: 'Matrix' })
  await cardMatrix.getByTestId('botao-favorito').click()
  await expect(cardMatrix).toHaveAttribute('data-favoritado', 'true')
  await expect(cardMatrix.getByTestId('botao-favorito')).toContainText('Remover dos favoritos')

  await abrirMenuSeCelular(page)
  await page.getByTestId('link-favoritos').click()
  await expect(page).toHaveURL(/\/favoritos$/)
  await expect(page.getByTestId('filme-titulo')).toHaveText(['Matrix'])

  await page.getByTestId('botao-favorito').click()
  await expect(page.getByTestId('sem-favoritos')).toContainText('Você ainda não tem filmes favoritos.')

  await abrirMenuSeCelular(page)
  await page.getByTestId('botao-sair').click()
  await expect(page).toHaveURL(/\/login$/)
})

test('busca filtra os filmes do catálogo', async ({ page }) => {
  await fazerLogin(page)
  await page.getByTestId('input-busca').fill('toy')
  await expect(page.getByTestId('filme-titulo')).toHaveText(['Toy Story'])
  await page.getByTestId('input-busca').fill('xyz')
  await expect(page.getByTestId('sem-resultados')).toBeVisible()
})
