/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19  Distrib 10.11.14-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: 127.0.0.1    Database: sistema_gestao
-- ------------------------------------------------------
-- Server version	10.11.14-MariaDB-0ubuntu0.24.04.1

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nome` varchar(100) NOT NULL,
  `descricao` text DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_categorias_nome` (`nome`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES
(1,'Eletrônicos','Produtos eletrônicos',1,'2026-08-11 14:19:36'),
(2,'Informática','Produtos de informática',1,'2026-08-11 14:19:36'),
(3,'Acessórios','Acessórios diversos',1,'2026-08-11 14:19:36'),
(4,'Serviços','Serviços prestados',1,'2026-08-11 14:19:36'),
(5,'Outros','Outros produtos e serviços',1,'2026-08-11 14:19:36'),
(8,'Eletrônicos1','Produtos eletrônicos em geral',1,'2026-08-12 12:09:48');
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clientes`
--

DROP TABLE IF EXISTS `clientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `clientes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nome` varchar(150) NOT NULL,
  `tipo` enum('PF','PJ') NOT NULL DEFAULT 'PF',
  `documento` varchar(30) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `telefone` varchar(30) DEFAULT NULL,
  `observacoes` text DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  `atualizado_em` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_clientes_nome` (`nome`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clientes`
--

LOCK TABLES `clientes` WRITE;
/*!40000 ALTER TABLE `clientes` DISABLE KEYS */;
INSERT INTO `clientes` VALUES
(1,'João da Silva','PF','12345678900','joao@email.com','35999999999','Cliente de teste',1,'2026-08-12 22:39:25','2026-08-12 22:39:25');
/*!40000 ALTER TABLE `clientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `estoque_movimentacoes`
--

DROP TABLE IF EXISTS `estoque_movimentacoes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `estoque_movimentacoes` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `produto_id` bigint(20) unsigned DEFAULT NULL,
  `nome_produto` varchar(150) DEFAULT NULL,
  `usuario_id` bigint(20) unsigned DEFAULT NULL,
  `tipo` enum('ENTRADA','SAIDA_VENDA','SAIDA_OS','DEVOLUCAO_CLIENTE','DEVOLUCAO_FORNECEDOR','AJUSTE_POSITIVO','AJUSTE_NEGATIVO','TRANSFERENCIA') NOT NULL,
  `quantidade` decimal(12,3) NOT NULL,
  `saldo_anterior` decimal(12,3) NOT NULL,
  `saldo_posterior` decimal(12,3) NOT NULL,
  `origem` varchar(30) DEFAULT NULL,
  `origem_id` bigint(20) unsigned DEFAULT NULL,
  `observacao` text DEFAULT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_estoque_produto` (`produto_id`),
  KEY `idx_estoque_usuario` (`usuario_id`),
  KEY `idx_estoque_data` (`criado_em`),
  CONSTRAINT `fk_estoque_produto` FOREIGN KEY (`produto_id`) REFERENCES `produtos` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_estoque_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_estoque_quantidade` CHECK (`quantidade` > 0),
  CONSTRAINT `chk_estoque_saldo_anterior` CHECK (`saldo_anterior` >= 0),
  CONSTRAINT `chk_estoque_saldo_posterior` CHECK (`saldo_posterior` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `estoque_movimentacoes`
--

LOCK TABLES `estoque_movimentacoes` WRITE;
/*!40000 ALTER TABLE `estoque_movimentacoes` DISABLE KEYS */;
INSERT INTO `estoque_movimentacoes` VALUES
(1,NULL,NULL,1,'ENTRADA',10.000,0.000,10.000,'COMPRA',NULL,'Entrada inicial de estoque','2026-08-12 22:52:24'),
(2,NULL,NULL,1,'SAIDA_VENDA',3.000,10.000,7.000,'VENDA',NULL,'Saída de teste','2026-08-12 22:54:58'),
(3,NULL,NULL,1,'SAIDA_VENDA',2.000,7.000,5.000,'VENDA',1,'Venda #1','2026-08-12 23:03:01'),
(4,NULL,NULL,1,'SAIDA_VENDA',1.000,5.000,4.000,'VENDA',3,'Venda #3','2026-08-12 23:06:52'),
(5,11,NULL,1,'ENTRADA',10.000,0.000,10.000,'MANUAL',NULL,'Teste de entrada','2026-08-14 13:12:55'),
(6,NULL,NULL,1,'ENTRADA',10.000,0.000,10.000,'MANUAL',NULL,'Teste de entrada','2026-08-14 13:17:37'),
(7,11,NULL,1,'SAIDA_VENDA',2.000,10.000,8.000,'VENDA',17,'Venda #17','2026-08-15 13:10:06'),
(8,11,NULL,1,'SAIDA_VENDA',1.000,8.000,7.000,'VENDA',18,'Venda #18','2026-08-15 13:17:02'),
(9,11,NULL,1,'SAIDA_VENDA',1.000,7.000,6.000,'VENDA',19,'Venda #19','2026-08-15 13:18:37'),
(10,11,NULL,1,'SAIDA_VENDA',1.000,6.000,5.000,'VENDA',20,'Venda #20','2026-08-15 13:21:43'),
(11,11,NULL,1,'SAIDA_VENDA',1.000,5.000,4.000,'VENDA',23,'Venda #23','2026-08-15 13:45:17'),
(12,11,NULL,1,'SAIDA_VENDA',1.000,4.000,3.000,'VENDA',26,'Venda #26','2026-08-15 13:54:17'),
(13,11,NULL,1,'DEVOLUCAO_CLIENTE',1.000,3.000,4.000,'VENDA',26,'Estorno da venda #26','2026-08-15 13:54:46'),
(14,11,NULL,1,'SAIDA_VENDA',1.000,4.000,3.000,'VENDA',27,'Venda #27','2026-08-18 12:51:12'),
(15,11,NULL,1,'DEVOLUCAO_CLIENTE',1.000,3.000,4.000,'VENDA',27,'Estorno da venda #27','2026-08-18 12:53:02'),
(16,11,NULL,1,'DEVOLUCAO_CLIENTE',1.000,4.000,5.000,'VENDA',23,'Estorno da venda #23','2026-08-18 13:02:47'),
(17,16,NULL,1,'ENTRADA',5.000,0.000,5.000,'MANUAL',NULL,'Entrada manual de teste','2026-08-18 18:35:57'),
(18,16,NULL,1,'ENTRADA',5.000,5.000,10.000,'MANUAL',NULL,'Entrada manual de teste','2026-08-18 18:36:14'),
(19,16,NULL,1,'ENTRADA',5.000,10.000,15.000,'MANUAL',NULL,'Entrada manual de teste','2026-08-18 18:39:59'),
(20,16,NULL,1,'ENTRADA',5.000,15.000,20.000,'MANUAL',NULL,'Entrada manual de teste','2026-08-18 18:40:37'),
(21,12,NULL,1,'ENTRADA',10.000,0.000,10.000,'MANUAL',NULL,'compra feita','2026-08-18 18:44:23'),
(22,7,NULL,1,'ENTRADA',12.000,0.000,12.000,'MANUAL',NULL,NULL,'2026-08-19 12:26:32'),
(23,7,NULL,1,'SAIDA_VENDA',1.000,12.000,11.000,'VENDA',28,'Venda #28','2026-08-19 12:26:51');
/*!40000 ALTER TABLE `estoque_movimentacoes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ordem_servico_historico`
--

DROP TABLE IF EXISTS `ordem_servico_historico`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ordem_servico_historico` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `ordem_servico_id` bigint(20) unsigned NOT NULL,
  `usuario_id` bigint(20) unsigned DEFAULT NULL,
  `status_anterior` varchar(40) DEFAULT NULL,
  `status_novo` varchar(40) NOT NULL,
  `observacao` text DEFAULT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_os_historico_os` (`ordem_servico_id`),
  KEY `idx_os_historico_usuario` (`usuario_id`),
  CONSTRAINT `fk_os_historico_os` FOREIGN KEY (`ordem_servico_id`) REFERENCES `ordens_servico` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_os_historico_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ordem_servico_historico`
--

LOCK TABLES `ordem_servico_historico` WRITE;
/*!40000 ALTER TABLE `ordem_servico_historico` DISABLE KEYS */;
/*!40000 ALTER TABLE `ordem_servico_historico` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ordem_servico_itens`
--

DROP TABLE IF EXISTS `ordem_servico_itens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ordem_servico_itens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `ordem_servico_id` bigint(20) unsigned NOT NULL,
  `produto_id` bigint(20) unsigned NOT NULL,
  `descricao` varchar(255) DEFAULT NULL,
  `quantidade` decimal(12,3) NOT NULL,
  `preco_unitario` decimal(12,2) NOT NULL,
  `desconto` decimal(12,2) NOT NULL DEFAULT 0.00,
  `subtotal` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_os_itens_os` (`ordem_servico_id`),
  KEY `idx_os_itens_produto` (`produto_id`),
  CONSTRAINT `fk_os_itens_os` FOREIGN KEY (`ordem_servico_id`) REFERENCES `ordens_servico` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_os_itens_produto` FOREIGN KEY (`produto_id`) REFERENCES `produtos` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `chk_os_itens_quantidade` CHECK (`quantidade` > 0),
  CONSTRAINT `chk_os_itens_preco` CHECK (`preco_unitario` >= 0),
  CONSTRAINT `chk_os_itens_desconto` CHECK (`desconto` >= 0),
  CONSTRAINT `chk_os_itens_subtotal` CHECK (`subtotal` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ordem_servico_itens`
--

LOCK TABLES `ordem_servico_itens` WRITE;
/*!40000 ALTER TABLE `ordem_servico_itens` DISABLE KEYS */;
/*!40000 ALTER TABLE `ordem_servico_itens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ordens_servico`
--

DROP TABLE IF EXISTS `ordens_servico`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `ordens_servico` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `numero` bigint(20) unsigned NOT NULL,
  `cliente_id` bigint(20) unsigned DEFAULT NULL,
  `responsavel_id` bigint(20) unsigned DEFAULT NULL,
  `descricao` text DEFAULT NULL,
  `observacoes` text DEFAULT NULL,
  `status` enum('ABERTA','EM_ANALISE','AGUARDANDO_APROVACAO','APROVADA','EM_EXECUCAO','CONCLUIDA','ENTREGUE','CANCELADA') NOT NULL DEFAULT 'ABERTA',
  `subtotal` decimal(12,2) NOT NULL DEFAULT 0.00,
  `desconto` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total` decimal(12,2) NOT NULL DEFAULT 0.00,
  `data_abertura` datetime NOT NULL DEFAULT current_timestamp(),
  `data_previsao` datetime DEFAULT NULL,
  `data_conclusao` datetime DEFAULT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  `atualizado_em` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_os_numero` (`numero`),
  KEY `idx_os_cliente` (`cliente_id`),
  KEY `idx_os_responsavel` (`responsavel_id`),
  KEY `idx_os_status` (`status`),
  KEY `idx_os_data_abertura` (`data_abertura`),
  CONSTRAINT `fk_os_cliente` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_os_responsavel` FOREIGN KEY (`responsavel_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_os_subtotal` CHECK (`subtotal` >= 0),
  CONSTRAINT `chk_os_desconto` CHECK (`desconto` >= 0),
  CONSTRAINT `chk_os_total` CHECK (`total` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ordens_servico`
--

LOCK TABLES `ordens_servico` WRITE;
/*!40000 ALTER TABLE `ordens_servico` DISABLE KEYS */;
/*!40000 ALTER TABLE `ordens_servico` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `perfis`
--

DROP TABLE IF EXISTS `perfis`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `perfis` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `nome` varchar(50) NOT NULL,
  `descricao` varchar(255) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_perfis_nome` (`nome`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `perfis`
--

LOCK TABLES `perfis` WRITE;
/*!40000 ALTER TABLE `perfis` DISABLE KEYS */;
INSERT INTO `perfis` VALUES
(1,'ADMIN','Administrador do sistema',1,'2026-08-11 14:18:47'),
(2,'GERENTE','Gerenciamento do sistema',1,'2026-08-11 14:18:47'),
(3,'OPERADOR','Operação do sistema',1,'2026-08-11 14:18:47');
/*!40000 ALTER TABLE `perfis` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `produtos`
--

DROP TABLE IF EXISTS `produtos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `produtos` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `categoria_id` bigint(20) unsigned DEFAULT NULL,
  `codigo_barras` varchar(50) DEFAULT NULL,
  `codigo_interno` varchar(50) DEFAULT NULL,
  `nome` varchar(150) NOT NULL,
  `descricao` text DEFAULT NULL,
  `tipo` enum('PRODUTO','SERVICO') NOT NULL DEFAULT 'PRODUTO',
  `preco_custo` decimal(12,2) NOT NULL DEFAULT 0.00,
  `preco_venda` decimal(12,2) NOT NULL DEFAULT 0.00,
  `estoque_minimo` decimal(12,3) NOT NULL DEFAULT 0.000,
  `controla_estoque` tinyint(1) NOT NULL DEFAULT 1,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  `atualizado_em` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_produtos_codigo_barras` (`codigo_barras`),
  UNIQUE KEY `uk_produtos_codigo_interno` (`codigo_interno`),
  KEY `idx_produtos_nome` (`nome`),
  KEY `idx_produtos_categoria` (`categoria_id`),
  CONSTRAINT `fk_produtos_categoria` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_produtos_preco_custo` CHECK (`preco_custo` >= 0),
  CONSTRAINT `chk_produtos_preco_venda` CHECK (`preco_venda` >= 0),
  CONSTRAINT `chk_produtos_estoque_minimo` CHECK (`estoque_minimo` >= 0),
  CONSTRAINT `chk_servico_nao_controla_estoque` CHECK (`tipo` = 'PRODUTO' or `controla_estoque` = 0)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `produtos`
--

LOCK TABLES `produtos` WRITE;
/*!40000 ALTER TABLE `produtos` DISABLE KEYS */;
INSERT INTO `produtos` VALUES
(2,2,'789000000002','INF001','Teclado USB','Teclado USB padrão','PRODUTO',35.00,69.90,5.000,1,1,'2026-08-11 14:20:03','2026-08-14 10:59:40'),
(4,4,NULL,'SER001','Manutenção preventiva','Serviço de manutenção preventiva','SERVICO',0.00,100.00,0.000,0,1,'2026-08-11 14:20:03','2026-08-14 09:17:23'),
(7,2,'7891234567890','MOU001','Mouse Gamer','','PRODUTO',50.00,99.90,6.000,1,1,'2026-08-11 14:55:05','2026-08-18 15:28:42'),
(9,NULL,NULL,NULL,'Teclado Mecânico',NULL,'PRODUTO',100.00,199.90,0.000,1,1,'2026-08-11 15:30:00','2026-08-11 15:30:00'),
(11,NULL,NULL,NULL,'Mouse Gamer',NULL,'PRODUTO',50.00,99.90,0.000,1,1,'2026-08-12 13:54:01','2026-08-13 14:18:00'),
(12,1,'','ATT053','Mouse Gamer ATTACK','','PRODUTO',25.00,69.90,20.000,1,1,'2026-08-13 12:02:01','2026-08-14 10:08:00'),
(16,1,'3796000','ATT054','Mouse Gamer ATTACK','','PRODUTO',20.00,50.00,10.000,1,1,'2026-08-13 13:56:37','2026-08-13 13:56:37');
/*!40000 ALTER TABLE `produtos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `perfil_id` bigint(20) unsigned NOT NULL,
  `nome` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `senha_hash` varchar(255) NOT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `ultimo_login` datetime DEFAULT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  `atualizado_em` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_usuarios_email` (`email`),
  KEY `fk_usuarios_perfil` (`perfil_id`),
  CONSTRAINT `fk_usuarios_perfil` FOREIGN KEY (`perfil_id`) REFERENCES `perfis` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES
(1,1,'Administrador','admin@sistema.com','scrypt:32768:8:1$TaKKbrAO8QbyoNDy$42ef224517dcd431eeb3bddd3ab95191d961b2a5dfd5e9f3113612115658716ef63dbc3a93f7210b3e5bef8ba81660d92f3832090e5a0bc70f9aee0aba999c5d',1,'2026-08-19 12:26:06','2026-08-12 16:44:24','2026-08-19 12:26:06');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `venda_itens`
--

DROP TABLE IF EXISTS `venda_itens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `venda_itens` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `venda_id` bigint(20) unsigned NOT NULL,
  `produto_id` bigint(20) unsigned DEFAULT NULL,
  `nome_produto` varchar(150) NOT NULL,
  `codigo_barras` varchar(50) DEFAULT NULL,
  `codigo_interno` varchar(50) DEFAULT NULL,
  `quantidade` decimal(12,3) NOT NULL,
  `preco_unitario` decimal(12,2) NOT NULL,
  `desconto` decimal(12,2) NOT NULL DEFAULT 0.00,
  `subtotal` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_venda_itens_venda` (`venda_id`),
  KEY `idx_venda_itens_produto` (`produto_id`),
  CONSTRAINT `fk_venda_itens_produto` FOREIGN KEY (`produto_id`) REFERENCES `produtos` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_venda_itens_venda` FOREIGN KEY (`venda_id`) REFERENCES `vendas` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_venda_itens_quantidade` CHECK (`quantidade` > 0),
  CONSTRAINT `chk_venda_itens_preco` CHECK (`preco_unitario` >= 0),
  CONSTRAINT `chk_venda_itens_desconto` CHECK (`desconto` >= 0),
  CONSTRAINT `chk_venda_itens_subtotal` CHECK (`subtotal` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `venda_itens`
--

LOCK TABLES `venda_itens` WRITE;
/*!40000 ALTER TABLE `venda_itens` DISABLE KEYS */;
INSERT INTO `venda_itens` VALUES
(1,1,NULL,'',NULL,NULL,2.000,100.00,0.00,200.00),
(2,3,NULL,'',NULL,NULL,1.000,100.00,0.00,100.00),
(4,12,4,'Manutenção preventiva',NULL,'SER001',2.000,100.00,0.00,200.00),
(5,13,4,'Manutenção preventiva',NULL,'SER001',1.000,100.00,0.00,100.00),
(6,14,4,'Manutenção preventiva',NULL,'SER001',1.000,100.00,0.00,100.00),
(7,15,4,'Manutenção preventiva',NULL,'SER001',1.000,100.00,0.00,100.00),
(8,16,4,'Manutenção preventiva',NULL,'SER001',2.000,100.00,0.00,200.00),
(9,17,11,'Mouse Gamer',NULL,NULL,2.000,99.90,0.00,199.80),
(10,18,11,'Mouse Gamer',NULL,NULL,1.000,99.90,0.00,99.90),
(11,19,11,'Mouse Gamer',NULL,NULL,1.000,99.90,0.00,99.90),
(12,20,11,'Mouse Gamer',NULL,NULL,1.000,99.90,0.00,99.90),
(13,21,4,'Manutenção preventiva',NULL,'SER001',1.000,100.00,0.00,100.00),
(14,22,4,'Manutenção preventiva',NULL,'SER001',1.000,100.00,0.00,100.00),
(15,23,11,'Mouse Gamer',NULL,NULL,1.000,99.90,0.00,99.90),
(16,24,4,'Manutenção preventiva',NULL,'SER001',1.000,100.00,0.00,100.00),
(17,25,4,'Manutenção preventiva',NULL,'SER001',1.000,100.00,0.00,100.00),
(18,26,11,'Mouse Gamer',NULL,NULL,1.000,99.90,0.00,99.90),
(19,27,11,'Mouse Gamer',NULL,NULL,1.000,99.90,0.00,99.90),
(20,28,7,'Mouse Gamer','7891234567890','MOU001',1.000,99.90,0.00,99.90);
/*!40000 ALTER TABLE `venda_itens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendas`
--

DROP TABLE IF EXISTS `vendas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendas` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `cliente_id` bigint(20) unsigned DEFAULT NULL,
  `usuario_id` bigint(20) unsigned NOT NULL,
  `data_venda` datetime NOT NULL DEFAULT current_timestamp(),
  `subtotal` decimal(12,2) NOT NULL DEFAULT 0.00,
  `desconto` decimal(12,2) NOT NULL DEFAULT 0.00,
  `total` decimal(12,2) NOT NULL DEFAULT 0.00,
  `status` enum('ABERTA','CONCLUIDA','CANCELADA') NOT NULL DEFAULT 'ABERTA',
  `observacoes` text DEFAULT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_vendas_data` (`data_venda`),
  KEY `idx_vendas_cliente` (`cliente_id`),
  KEY `idx_vendas_usuario` (`usuario_id`),
  CONSTRAINT `fk_vendas_cliente` FOREIGN KEY (`cliente_id`) REFERENCES `clientes` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_vendas_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `chk_vendas_subtotal` CHECK (`subtotal` >= 0),
  CONSTRAINT `chk_vendas_desconto` CHECK (`desconto` >= 0),
  CONSTRAINT `chk_vendas_total` CHECK (`total` >= 0)
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendas`
--

LOCK TABLES `vendas` WRITE;
/*!40000 ALTER TABLE `vendas` DISABLE KEYS */;
INSERT INTO `vendas` VALUES
(1,1,1,'2026-08-12 23:03:01',200.00,0.00,200.00,'CONCLUIDA','Venda de teste','2026-08-12 23:03:01'),
(3,1,1,'2026-08-12 23:06:52',100.00,0.00,100.00,'CONCLUIDA',NULL,'2026-08-12 23:06:52'),
(12,NULL,1,'2026-08-14 13:18:38',200.00,0.00,200.00,'CONCLUIDA',NULL,'2026-08-14 13:18:38'),
(13,NULL,1,'2026-08-14 13:50:53',100.00,0.00,100.00,'CONCLUIDA',NULL,'2026-08-14 13:50:53'),
(14,NULL,1,'2026-08-14 13:51:39',100.00,0.00,100.00,'CONCLUIDA',NULL,'2026-08-14 13:51:39'),
(15,NULL,1,'2026-08-14 14:00:27',100.00,0.00,100.00,'CONCLUIDA',NULL,'2026-08-14 14:00:27'),
(16,NULL,1,'2026-08-14 19:12:56',200.00,0.00,200.00,'CONCLUIDA',NULL,'2026-08-14 19:12:56'),
(17,NULL,1,'2026-08-15 13:10:06',199.80,0.00,199.80,'CONCLUIDA',NULL,'2026-08-15 13:10:06'),
(18,NULL,1,'2026-08-15 13:17:02',99.90,0.00,99.90,'CONCLUIDA',NULL,'2026-08-15 13:17:02'),
(19,NULL,1,'2026-08-15 13:18:37',99.90,0.00,99.90,'CONCLUIDA',NULL,'2026-08-15 13:18:37'),
(20,NULL,1,'2026-08-15 13:21:43',99.90,0.00,99.90,'CONCLUIDA',NULL,'2026-08-15 13:21:43'),
(21,NULL,1,'2026-08-15 13:25:11',100.00,0.00,100.00,'CANCELADA',NULL,'2026-08-15 13:25:11'),
(22,NULL,1,'2026-08-15 13:45:06',100.00,0.00,100.00,'CONCLUIDA',NULL,'2026-08-15 13:45:06'),
(23,NULL,1,'2026-08-15 13:45:17',99.90,0.00,99.90,'CANCELADA',NULL,'2026-08-15 13:45:17'),
(24,NULL,1,'2026-08-15 13:45:21',100.00,0.00,100.00,'CONCLUIDA',NULL,'2026-08-15 13:45:21'),
(25,NULL,1,'2026-08-15 13:45:27',100.00,0.00,100.00,'CONCLUIDA',NULL,'2026-08-15 13:45:27'),
(26,NULL,1,'2026-08-15 13:54:17',99.90,0.00,99.90,'CANCELADA',NULL,'2026-08-15 13:54:17'),
(27,NULL,1,'2026-08-18 12:51:12',99.90,0.00,99.90,'CANCELADA',NULL,'2026-08-18 12:51:12'),
(28,NULL,1,'2026-08-19 12:26:51',99.90,0.00,99.90,'CONCLUIDA',NULL,'2026-08-19 12:26:51');
/*!40000 ALTER TABLE `vendas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'sistema_gestao'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-08-19 21:14:25
