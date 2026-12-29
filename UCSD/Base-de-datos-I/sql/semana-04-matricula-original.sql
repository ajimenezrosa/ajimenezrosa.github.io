-- UCSD · Bases de Datos I · Semana 04
-- Profesor José Alejandro Jiménez Rosa
-- Datos ficticios, tabla ORIGINAL sin normalizar (filas atómicas / 1FN).
-- Opcional después de la semana 05: ejecutar el archivo completo en SSMS.
-- No crea objetos persistentes ni modifica bases de datos existentes.
-- No ejecutar en servidores de producción.
SET NOCOUNT ON;

DECLARE @MatriculaOriginal TABLE (
    AlumnoID INT NOT NULL,
    CursoID INT NOT NULL,
    NombreAlumno NVARCHAR(80) NOT NULL,
    NombreCurso NVARCHAR(100) NOT NULL,
    DocenteID INT NOT NULL,
    NombreDocente NVARCHAR(80) NOT NULL,
    Nota TINYINT NOT NULL CHECK (Nota BETWEEN 0 AND 100),
    PRIMARY KEY (AlumnoID, CursoID)
);

INSERT INTO @MatriculaOriginal (AlumnoID, CursoID, NombreAlumno, NombreCurso, DocenteID, NombreDocente, Nota)
VALUES
    (101, 201, N'Ana Pérez', N'Bases de Datos I', 301, N'Laura Méndez', 92),
    (101, 202, N'Ana Pérez', N'Programación I', 302, N'Carlos Díaz', 88),
    (102, 201, N'Luis Gómez', N'Bases de Datos I', 301, N'Laura Méndez', 85),
    (102, 203, N'Luis Gómez', N'Diseño de Sistemas', 301, N'Laura Méndez', 90),
    (103, 202, N'María Santos', N'Programación I', 302, N'Carlos Díaz', 95),
    (103, 203, N'María Santos', N'Diseño de Sistemas', 301, N'Laura Méndez', 89),
    (104, 201, N'Pedro Ruiz', N'Bases de Datos I', 301, N'Laura Méndez', 78),
    (104, 204, N'Pedro Ruiz', N'Redes I', 303, N'Elena Vargas', 91);

SELECT AlumnoID, CursoID, NombreAlumno, NombreCurso, DocenteID, NombreDocente, Nota
FROM @MatriculaOriginal
ORDER BY AlumnoID, CursoID;

-- Continúa diseñando tu descomposición; esta semilla no incluye la solución.
-- Una variable de tabla existe únicamente durante este lote.
