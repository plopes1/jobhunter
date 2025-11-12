#!/usr/bin/env node
import { execSync } from "child_process";
import chalk from "chalk";
import path from "path";
import fs from "fs";
import inquirer from "inquirer";

async function main() {
  console.log(chalk.blue.bold("\n🔍 JobHunter — Buscador de subdomínios de vagas\n"));

  const { platform } = await inquirer.prompt([
    {
      type: "list",
      name: "platform",
      message: "Selecione a plataforma para buscar vagas:",
      choices: [
        { name: "Gupy", value: "gupy.io" },
        { name: "Inhire", value: "inhire.app" },
        { name: "Outro (apenas subdomínios)", value: "custom" },
      ],
    },
  ]);

  let domain = platform;
  if (platform === "custom") {
    const { customDomain } = await inquirer.prompt([
      {
        type: "input",
        name: "customDomain",
        message: "Digite o domínio (ex: exemplo.com):",
        validate: (input) => input.trim() !== "" || "O domínio não pode ser vazio.",
      },
    ]);
    domain = customDomain.trim();
  }

  const subfinderDir = path.resolve("bin", "subfinder", "cmd", "subfinder");
  const binaryPath = path.resolve("bin", "subfinder", "subfinder.exe");

  if (!fs.existsSync(binaryPath)) {
    console.log(chalk.yellow("Compilando o Subfinder (necessário Go)..."));
    try {
      execSync(`go build -o "${binaryPath}"`, { cwd: subfinderDir, stdio: "inherit" });
      console.log(chalk.green("Subfinder compilado com sucesso!\n"));
    } catch (err) {
      console.error(chalk.red("Erro ao compilar Subfinder:"), err.message);
      process.exit(1);
    }
  }

  try {
    console.log(chalk.blue(`Buscando subdomínios de ${domain}...\n`));
    const result = execSync(`"${binaryPath}" -d ${domain} -silent`, { encoding: "utf-8" });

    const subdomains = result
      .split("\n")
      .filter(Boolean)
      .map((s) => {
        if (platform === "inhire.app") {
          return `${s}/vagas`;
        }
        return s;
      });

    if (subdomains.length === 0) {
      console.log(chalk.yellow("Nenhum subdomínio encontrado."));
    } else {
      console.log(chalk.green("Subdomínios encontrados:\n"));
      subdomains.forEach((s) => {
        const url = `https://${s}`;
        console.log(chalk.cyan(`→ ${url}`));
      });
    }
  } catch (err) {
    console.error(chalk.red("Erro ao executar Subfinder:"), err.message);
  }
}

main();
