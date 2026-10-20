CREATE TABLE "applications" (
	"id" text PRIMARY KEY NOT NULL,
	"opportunity_id" text NOT NULL,
	"candidate_name" text NOT NULL,
	"candidate_email" text NOT NULL,
	"course" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'em_analise' NOT NULL,
	"stage_index" integer DEFAULT 0 NOT NULL,
	"created_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "followed_organizations" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"sector" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "opportunities" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"institution" text NOT NULL,
	"recruiter" text NOT NULL,
	"modality" text NOT NULL,
	"area" text NOT NULL,
	"location" text NOT NULL,
	"deadline" text NOT NULL,
	"slots" integer DEFAULT 1 NOT NULL,
	"compensation" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"requirements" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'pendente' NOT NULL,
	"created_at" text DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "opportunity_stages" (
	"id" text PRIMARY KEY NOT NULL,
	"opportunity_id" text NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"role" text NOT NULL,
	"status" text DEFAULT 'ativo' NOT NULL,
	"organization" text DEFAULT '' NOT NULL,
	"sector" text DEFAULT '' NOT NULL,
	"course" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"bio" text DEFAULT '' NOT NULL,
	"skills" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
INSERT INTO "opportunities" ("id","title","institution","recruiter","modality","area","location","deadline","slots","compensation","description","requirements","status") VALUES
('o1','Estágio em Desenvolvimento Front-end','Empresa Tech São Luís','Ana Souza','Estágio','Tecnologia','São Luís - MA (híbrido)','2026-11-15',3,'R$ 1.200/mês + vale-transporte','Atuação no desenvolvimento de interfaces web em React com foco em acessibilidade e componentes reutilizáveis.','Lógica de programação, HTML, CSS e noções de React. Cursando a partir do 4º período.','aberta'),
('o2','Iniciação Científica em Visão Computacional','Departamento de Engenharia de Eletricidade','Prof. Carlos Lima','IC','Ciência da Computação','Campus do Bacanga','2026-11-02',2,'Bolsa PIBIC','Pesquisa em detecção de objetos aplicada a imagens urbanas, com participação em artigos e eventos.','Python, noções de aprendizado de máquina e disponibilidade de 20h semanais.','aberta'),
('o3','Iniciação Tecnológica em Robótica','Liga Acadêmica de Robótica','Mariana Reis','IT','Engenharia','Campus do Bacanga','2026-10-30',4,'Bolsa de R$ 400','Desenvolvimento de protótipos de robôs seguidores de linha e participação em competições regionais.','C/C++ ou Python, interesse em eletrônica e trabalho em equipe.','aberta'),
('o4','Projeto de Extensão em Educação Digital','Pró-Reitoria de Extensão - UFMA','Prof. Joana Pires','Extensão','Educação','Campus do Bacanga (presencial)','2026-12-01',6,'Certificação de 60h','Oficinas de letramento digital para escolas públicas da região metropolitana de São Luís.','Disponibilidade para visitas semanais às escolas e boa comunicação.','aberta'),
('o5','Bolsa de Monitoria em Cálculo I','Departamento de Matemática','Prof. Ricardo Alves','Bolsa','Matemática','Campus do Bacanga','2026-10-25',2,'R$ 500/mês','Apoio a turmas de Cálculo I com plantões de dúvidas e listas de exercícios.','Ter sido aprovado em Cálculo I com nota igual ou superior a 8.','pendente'),
('o6','Estágio em Dados e BI','Consultoria Maranhão Dados','Pedro Matos','Estágio','Dados','São Luís - MA (remoto)','2026-09-30',1,'R$ 1.000/mês','Construção de painéis e rotinas de tratamento de dados para clientes do setor público.','SQL, Excel avançado e noções de Power BI.','encerrada');
--> statement-breakpoint
INSERT INTO "opportunity_stages" ("id","opportunity_id","position","name") VALUES
('s1-0','o1',0,'Análise Curricular'),('s1-1','o1',1,'Entrevista Técnica'),('s1-2','o1',2,'Resultado'),
('s2-0','o2',0,'Análise de Currículo'),('s2-1','o2',1,'Entrevista'),('s2-2','o2',2,'Resultado'),
('s3-0','o3',0,'Triagem'),('s3-1','o3',1,'Prova prática'),('s3-2','o3',2,'Resultado'),
('s4-0','o4',0,'Inscrição'),('s4-1','o4',1,'Entrevista de Seleção'),('s4-2','o4',2,'Resultado'),
('s5-0','o5',0,'Prova escrita'),('s5-1','o5',1,'Resultado'),
('s6-0','o6',0,'Análise Curricular'),('s6-1','o6',1,'Entrevista'),('s6-2','o6',2,'Resultado');
--> statement-breakpoint
INSERT INTO "applications" ("id","opportunity_id","candidate_name","candidate_email","course","status","stage_index") VALUES
('a1','o1','Lucas Ferreira','lucas.ferreira@discente.ufma.br','Ciência da Computação','em_analise',0),
('a2','o1','Beatriz Monteiro','beatriz.monteiro@discente.ufma.br','Sistemas de Informação','em_entrevista',1),
('a3','o1','Rafael Gomes','rafael.gomes@discente.ufma.br','Engenharia da Computação','reprovado',0),
('a4','o2','Lucas Ferreira','lucas.ferreira@discente.ufma.br','Ciência da Computação','em_analise',0),
('a5','o2','Camila Santos','camila.santos@discente.ufma.br','Ciência da Computação','em_analise',0),
('a6','o3','Lucas Ferreira','lucas.ferreira@discente.ufma.br','Ciência da Computação','aprovado',1);
--> statement-breakpoint
INSERT INTO "followed_organizations" ("id","name","kind","sector") VALUES
('f1','Empresa Tech São Luís','Empresa','Tecnologia'),
('f2','Prof. Carlos Lima','Professor','Engenharia Elétrica'),
('f3','Liga Acadêmica de Robótica','Liga Acadêmica','Engenharia'),
('f4','Pró-Reitoria de Extensão - UFMA','Setor UFMA','Extensão');
--> statement-breakpoint
INSERT INTO "profiles" ("id","name","email","role","status","organization","sector","course","phone","bio","skills") VALUES
('p1','Lucas Ferreira','lucas.ferreira@discente.ufma.br','aluno','ativo','','','Ciência da Computação','(98) 99123-4567','Estudante interessado em desenvolvimento web e dados.','React, TypeScript, Python, Git'),
('p2','Beatriz Monteiro','beatriz.monteiro@discente.ufma.br','aluno','ativo','','','Sistemas de Informação','(98) 98765-4321','Foco em processos e análise de dados.','SQL, Excel, Comunicação'),
('p3','Rafael Gomes','rafael.gomes@discente.ufma.br','aluno','suspenso','','','Engenharia da Computação','(98) 97777-1111','','C, Redes'),
('p4','Camila Santos','camila.santos@discente.ufma.br','aluno','ativo','','','Ciência da Computação','(98) 96666-2222','Pesquisa em visão computacional.','Python, Machine Learning'),
('p5','Ana Souza','ana.souza@empresatech.com.br','recrutador','ativo','Empresa Tech São Luís','Empresa','','(98) 3222-0000','Recrutamento de talentos em tecnologia.',''),
('p6','Prof. Carlos Lima','carlos.lima@ufma.br','recrutador','ativo','Departamento de Engenharia de Eletricidade','Professor','','(98) 3301-0000','Coordenação de projetos de pesquisa.',''),
('p7','Mariana Reis','mariana.reis@ligarobotica.ufma.br','recrutador','ativo','Liga Acadêmica de Robótica','Liga Acadêmica','','(98) 99999-3333','Coordenadora da liga de robótica.',''),
('p8','Admin UFMA','admin@ufma.br','administrador','ativo','Coordenação de Estágios','Setor UFMA','','(98) 3301-1000','Administração da plataforma.','');
