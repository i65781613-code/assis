#!/bin/bash

# Цвета для вывода
GREEN='\033[0-9;32m'
NC='\033[0m' # No Color

echo -e "${GREEN}Начинаю установку зависимостей...${NC}"

# Установка npm зависимостей
npm install

# Проверка и создание базы данных
echo -e "${GREEN}Настройка базы данных...${NC}"
npm run db:push

# Запуск приложения
echo -e "${GREEN}Запуск приложения...${NC}"
npm run dev
