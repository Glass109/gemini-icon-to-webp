#!/usr/bin/env node

import fs from 'fs-extra';
import path from 'path';
import { removeBackground } from '@imgly/background-removal-node';
import sharp from 'sharp';
import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import { Command } from 'commander';

const program = new Command();
program
  .option('-i, --input <dir>', 'Directorio de entrada', './input')
  .option('-o, --output <dir>', 'Directorio de salida final', './output')
  .option('-t, --temp <dir>', 'Directorio temporal', './temp_transparent')
  .option('-q, --quality <number>', 'Calidad WebP (0-100)', '75')
  .option('-k, --keep', 'Mantener archivos transparentes intermedios', false)
  .option('-f, --force', 'Sobreescribir archivos existentes sin preguntar', false)
  .option('-y, --yes', 'Omitir preguntas de configuración inicial', false)
  .parse(process.argv);

const options = program.opts();

async function processImage(filePath, outputDir, tempDir, quality, keepIntermediate, force) {
  const fileName = path.basename(filePath);
  const baseName = path.parse(fileName).name;
  const transparentPath = path.join(tempDir, `${baseName}.png`);
  const finalWebPPath = path.join(outputDir, `${baseName}.webp`);

  if (await fs.pathExists(finalWebPPath) && !force) {
    const { action } = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: `El archivo ${chalk.yellow(baseName + '.webp')} ya existe. ¿Qué deseas hacer?`,
        choices: [
          { name: 'Sobreescribir', value: 'overwrite' },
          { name: 'Omitir', value: 'skip' },
          { name: 'Cancelar proceso', value: 'abort' }
        ]
      }
    ]);

    if (action === 'skip') return 'skipped';
    if (action === 'abort') process.exit(0);
  }

  try {
    const spinnerBg = ora(`Quitando fondo: ${chalk.blue(fileName)}`).start();
    const blob = await removeBackground(filePath);
    const buffer = Buffer.from(await blob.arrayBuffer());
    await fs.ensureDir(tempDir);
    await fs.writeFile(transparentPath, buffer);
    spinnerBg.succeed(`Fondo eliminado: ${chalk.green(fileName)}`);

    const spinnerWebp = ora(`Convirtiendo a WebP (q${quality}): ${chalk.blue(baseName)}.webp`).start();
    await sharp(transparentPath)
      .webp({ quality: parseInt(quality), effort: 6 })
      .toFile(finalWebPPath);
    spinnerWebp.succeed(`WebP creado: ${chalk.green(baseName + '.webp')}`);

    if (!keepIntermediate) {
      await fs.remove(transparentPath);
    }

    return 'success';
  } catch (error) {
    console.error(chalk.red(`\n❌ Error procesando ${fileName}:`), error.message);
    return 'error';
  }
}

async function main() {
  console.log(chalk.bold.hex('#FF5A5F')('\n🏠 CasaFix Icon Processor v1.0\n'));

  let config = { ...options };

  if (!options.yes) {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'input',
        message: '¿Directorio de imágenes originales?',
        default: options.input,
      },
      {
        type: 'input',
        name: 'output',
        message: '¿Directorio de salida (WebP)?',
        default: options.output,
      },
      {
        type: 'number',
        name: 'quality',
        message: '¿Calidad de WebP (0-100)?',
        default: parseInt(options.quality),
        validate: (val) => (val >= 0 && val <= 100) || 'Debe ser entre 0 y 100',
      },
      {
        type: 'confirm',
        name: 'keep',
        message: '¿Mantener archivos PNG intermedios?',
        default: options.keep,
      }
    ]);
    config = { ...config, ...answers };
  }

  await fs.ensureDir(config.input);
  await fs.ensureDir(config.output);
  const tempDir = config.temp || './temp_transparent';

  const files = (await fs.readdir(config.input)).filter(f => 
    /\.(png|jpe?g|webp)$/i.test(f)
  );

  if (files.length === 0) {
    console.log(chalk.yellow(`\n⚠️ No se encontraron imágenes en ${config.input}`));
    return;
  }

  console.log(chalk.cyan(`\n📦 Procesando ${files.length} imágenes...\n`));

  let results = { success: 0, skipped: 0, error: 0 };
  
  for (const file of files) {
    const status = await processImage(
      path.join(config.input, file), 
      config.output, 
      tempDir, 
      config.quality, 
      config.keep,
      config.force
    );
    results[status]++;
  }

  if (!config.keep && await fs.pathExists(tempDir)) {
    const remaining = await fs.readdir(tempDir);
    if (remaining.length === 0) await fs.remove(tempDir);
  }

  console.log(chalk.bold(`\n✨ Proceso terminado:`));
  console.log(`✅ Exitosos: ${chalk.green(results.success)}`);
  if (results.skipped > 0) console.log(`⏩ Omitidos: ${chalk.yellow(results.skipped)}`);
  if (results.error > 0) console.log(`❌ Errores: ${chalk.red(results.error)}`);
  console.log(chalk.dim(`\nCarpeta de salida: ${path.resolve(config.output)}\n`));
}

main().catch(err => {
  console.error(chalk.red('Error fatal:'), err);
  process.exit(1);
});
