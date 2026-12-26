/*
UCSD · Bases de Datos I · Laboratorio ClinicaDBI
Profesor: José Alejandro Jiménez Rosa
Datos completamente artificiales. Ejecutar SOLO en instancia personal/curso.
SQL Server 2016 SP1+; recomendado SQL Server 2022 Developer (aprendizaje) o Express.
No sobrescribe tablas ni elimina bases. Si ya fue instalado, no vuelva a ejecutar.
*/
USE master;
GO
IF DB_ID(N'ClinicaDBI') IS NULL
    EXEC(N'CREATE DATABASE ClinicaDBI');
GO
USE ClinicaDBI;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME() <> N'ClinicaDBI' THROW 50000, N'Base de destino incorrecta', 1;
IF OBJECT_ID(N'dbo.Pais',N'U') IS NOT NULL
 OR OBJECT_ID(N'dbo.Paciente',N'U') IS NOT NULL
 OR OBJECT_ID(N'dbo.Medico',N'U') IS NOT NULL
 OR OBJECT_ID(N'dbo.Especialidad',N'U') IS NOT NULL
 OR OBJECT_ID(N'dbo.MedicoEspecialidad',N'U') IS NOT NULL
 OR OBJECT_ID(N'dbo.Turno',N'U') IS NOT NULL
 OR OBJECT_ID(N'dbo.HistoriaPaciente',N'U') IS NOT NULL
    THROW 50001,N'Ya hay objetos del laboratorio; no se sobrescribirán.',1;
BEGIN TRY
 BEGIN TRAN;
 CREATE TABLE dbo.Pais (
  PaisID int NOT NULL CONSTRAINT PK_Pais PRIMARY KEY,
  Nombre nvarchar(80) NOT NULL CONSTRAINT UQ_Pais_Nombre UNIQUE
 );
 CREATE TABLE dbo.Paciente (
  PacienteID int NOT NULL CONSTRAINT PK_Paciente PRIMARY KEY,
  Nombre nvarchar(80) NOT NULL,
  Apellido nvarchar(80) NOT NULL,
  FechaNacimiento date NOT NULL,
  Email nvarchar(160) NULL,
  PaisID int NULL CONSTRAINT FK_Paciente_Pais REFERENCES dbo.Pais(PaisID)
 );
 CREATE TABLE dbo.Medico (
  MedicoID int NOT NULL CONSTRAINT PK_Medico PRIMARY KEY,
  Nombre nvarchar(80) NOT NULL,
  Apellido nvarchar(80) NOT NULL
 );
 CREATE TABLE dbo.Especialidad (
  EspecialidadID int NOT NULL CONSTRAINT PK_Especialidad PRIMARY KEY,
  Nombre nvarchar(100) NOT NULL CONSTRAINT UQ_Especialidad_Nombre UNIQUE
 );
 CREATE TABLE dbo.MedicoEspecialidad (
  MedicoID int NOT NULL CONSTRAINT FK_ME_Medico REFERENCES dbo.Medico(MedicoID),
  EspecialidadID int NOT NULL CONSTRAINT FK_ME_Especialidad REFERENCES dbo.Especialidad(EspecialidadID),
  CONSTRAINT PK_MedicoEspecialidad PRIMARY KEY(MedicoID,EspecialidadID)
 );
 CREATE TABLE dbo.Turno (
  TurnoID int NOT NULL CONSTRAINT PK_Turno PRIMARY KEY,
  PacienteID int NOT NULL CONSTRAINT FK_Turno_Paciente REFERENCES dbo.Paciente(PacienteID),
  MedicoID int NOT NULL CONSTRAINT FK_Turno_Medico REFERENCES dbo.Medico(MedicoID),
  FechaHora datetime2(0) NOT NULL,
  Estado nvarchar(20) NOT NULL CONSTRAINT DF_Turno_Estado DEFAULT(N'Pendiente'),
  Costo decimal(10,2) NOT NULL,
  CONSTRAINT CK_Turno_Estado CHECK (Estado IN(N'Pendiente',N'Completado',N'Cancelado')),
  CONSTRAINT CK_Turno_Costo CHECK (Costo>=0)
 );
 CREATE TABLE dbo.HistoriaPaciente (
  HistoriaID int NOT NULL CONSTRAINT PK_HistoriaPaciente PRIMARY KEY,
  PacienteID int NOT NULL CONSTRAINT FK_Historia_Paciente REFERENCES dbo.Paciente(PacienteID),
  FechaRegistro date NOT NULL,
  Descripcion nvarchar(200) NOT NULL
 );
 INSERT dbo.Pais(PaisID,Nombre) VALUES (1,N'República Dominicana'),(2,N'Colombia'),(3,N'México');
 INSERT dbo.Paciente(PacienteID,Nombre,Apellido,FechaNacimiento,Email,PaisID) VALUES
 (1,N'Ana',N'Prueba','1999-02-10',N'ana@example.test',1),
 (2,N'Marcos',N'Prueba','1988-06-12',N'marcos@example.test',1),
 (3,N'Julia',N'Prueba','1995-08-15',NULL,2),
 (4,N'Daniel',N'Prueba','2001-01-20',N'daniel@example.test',3),
 (5,N'Rosa',N'Prueba','1979-10-01',NULL,1),
 (6,N'Lucía',N'Prueba','2002-12-03',NULL,NULL);
 INSERT dbo.Medico(MedicoID,Nombre,Apellido) VALUES
 (1,N'Elena',N'Ejemplo'),(2,N'Carlos',N'Ejemplo'),(3,N'Isabel',N'Ejemplo'),(4,N'Rafael',N'Ejemplo');
 INSERT dbo.Especialidad(EspecialidadID,Nombre) VALUES
 (1,N'Medicina general'),(2,N'Pediatría'),(3,N'Cardiología'),(4,N'Dermatología');
 INSERT dbo.MedicoEspecialidad(MedicoID,EspecialidadID) VALUES (1,1),(1,2),(2,3),(3,1),(4,4);
 INSERT dbo.Turno(TurnoID,PacienteID,MedicoID,FechaHora,Estado,Costo) VALUES
 (1,1,1,'2027-01-10T09:00:00',N'Completado',500.00),
 (2,1,2,'2027-01-12T10:00:00',N'Completado',1200.00),
 (3,2,1,'2027-01-13T11:00:00',N'Pendiente',500.00),
 (4,3,2,'2027-01-14T09:30:00',N'Cancelado',0.00),
 (5,4,3,'2027-01-15T14:00:00',N'Completado',750.00),
 (6,5,3,'2027-01-18T10:30:00',N'Pendiente',750.00),
 (7,2,2,'2027-01-20T08:00:00',N'Completado',1200.00),
 (8,3,1,'2027-01-21T16:30:00',N'Completado',500.00);
 INSERT dbo.HistoriaPaciente(HistoriaID,PacienteID,FechaRegistro,Descripcion) VALUES
 (1,1,'2027-01-10',N'Registro ficticio A'),
 (2,1,'2027-01-12',N'Registro ficticio B'),
 (3,2,'2027-01-13',N'Registro ficticio C'),
 (4,4,'2027-01-15',N'Registro ficticio D');
 COMMIT;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK;
 THROW;
END CATCH;
GO
SELECT N'Paciente' Tabla,COUNT(*) Filas FROM dbo.Paciente UNION ALL
SELECT N'Medico',COUNT(*) FROM dbo.Medico UNION ALL
SELECT N'Turno',COUNT(*) FROM dbo.Turno UNION ALL
SELECT N'HistoriaPaciente',COUNT(*) FROM dbo.HistoriaPaciente;
-- Resultado esperado: 6 pacientes, 4 médicos, 8 turnos, 4 historias.
