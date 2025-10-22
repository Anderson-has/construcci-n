# Arquitectura Refactorizada - Principio de Responsabilidad Única (SRP)

## 📋 Resumen de la Refactorización

Este proyecto ha sido refactorizado aplicando estrictamente el **Principio de Responsabilidad Única (SRP)** de la Programación Orientada a Objetos. Se han separado las responsabilidades en clases JavaScript puras, eliminando la lógica de negocio de los componentes React.

## 🏗️ Estructura de la Nueva Arquitectura

### 1. **Entidades/Modelos** (`src/models/`)
**Responsabilidad única:** Almacenar y gestionar datos de estado

- **`Vector3D.js`** - Representa un vector en el espacio 3D
- **`Matrix.js`** - Representa una matriz matemática
- **`VectorSet.js`** - Representa un conjunto de vectores

### 2. **Servicios/Lógica de Negocio** (`src/services/`)
**Responsabilidad única:** Realizar cálculos matemáticos y aplicar reglas de negocio

- **`VectorOperationsService.js`** - Operaciones con vectores (suma, resta, producto punto, etc.)
- **`MatrixOperationsService.js`** - Operaciones con matrices (suma, multiplicación, determinante, etc.)
- **`OrthonormalizationService.js`** - Proceso de Gram-Schmidt y ortonormalización
- **`VectorDependencyService.js`** - Análisis de dependencia lineal de vectores

### 3. **Persistencia** (`src/persistence/`)
**Responsabilidad única:** Guardar y cargar datos

- **`VectorPersistence.js`** - Persistencia de vectores (localStorage, export/import)
- **`MatrixPersistence.js`** - Persistencia de matrices (localStorage, export/import)

### 4. **Presentación/Visualización** (`src/presentation/`)
**Responsabilidad única:** Renderizar y visualizar datos

- **`VectorRenderer.js`** - Renderizado de vectores en canvas HTML
- **`MatrixRenderer.js`** - Renderizado de matrices en DOM
- **`VisualizationController.js`** - Controlador de visualizaciones

### 5. **Componentes React Refactorizados** (`src/components/`)
**Responsabilidad única:** Solo presentación e interacción con el usuario

- **`VectorOperationsRefactored.tsx`** - Interfaz para operaciones con vectores
- **`MatrixOperationsRefactored.tsx`** - Interfaz para operaciones con matrices
- **`OrthonormalizationRefactored.tsx`** - Interfaz para ortonormalización
- **`VectorDependencyRefactored.tsx`** - Interfaz para análisis de dependencia

## 🔄 Flujo de Datos

```
Usuario → Componente React → Servicio → Entidad → Persistencia
                ↓
         Presentación ← Renderer ← Servicio ← Entidad
```

## ✅ Beneficios de la Refactorización

### 1. **Alta Cohesión**
- Cada clase tiene una responsabilidad específica y bien definida
- Las clases están altamente cohesionadas internamente

### 2. **Bajo Acoplamiento**
- Los componentes React solo dependen de los servicios
- Los servicios son independientes entre sí
- Fácil testing y mantenimiento

### 3. **Reutilización**
- Los servicios pueden ser utilizados por cualquier componente
- Las entidades pueden ser reutilizadas en diferentes contextos
- Los renderers son independientes de la lógica de negocio

### 4. **Testabilidad**
- Cada clase puede ser probada independientemente
- Fácil mockeo de dependencias
- Tests unitarios más simples y enfocados

### 5. **Mantenibilidad**
- Cambios en la lógica de negocio no afectan la presentación
- Cambios en la presentación no afectan la lógica de negocio
- Fácil adición de nuevas funcionalidades

## 🎯 Principios Aplicados

### **Principio de Responsabilidad Única (SRP)**
- ✅ Cada clase tiene una sola razón para cambiar
- ✅ Responsabilidades claramente separadas
- ✅ Alta cohesión dentro de cada clase

### **Principio Abierto/Cerrado (OCP)**
- ✅ Clases abiertas para extensión, cerradas para modificación
- ✅ Fácil adición de nuevos tipos de operaciones

### **Principio de Sustitución de Liskov (LSP)**
- ✅ Las subclases pueden sustituir a sus clases base
- ✅ Comportamiento predecible en las jerarquías

### **Principio de Segregación de Interfaces (ISP)**
- ✅ Interfaces específicas para cada responsabilidad
- ✅ No hay dependencias de métodos no utilizados

### **Principio de Inversión de Dependencias (DIP)**
- ✅ Dependencias hacia abstracciones, no hacia concreciones
- ✅ Inyección de dependencias en los componentes

## 📁 Estructura de Archivos

```
src/
├── models/                 # Entidades/Modelos
│   ├── Vector3D.js
│   ├── Matrix.js
│   └── VectorSet.js
├── services/              # Lógica de Negocio
│   ├── VectorOperationsService.js
│   ├── MatrixOperationsService.js
│   ├── OrthonormalizationService.js
│   └── VectorDependencyService.js
├── persistence/            # Persistencia
│   ├── VectorPersistence.js
│   └── MatrixPersistence.js
├── presentation/          # Visualización
│   ├── VectorRenderer.js
│   ├── MatrixRenderer.js
│   └── VisualizationController.js
├── components/            # Componentes React (Solo Presentación)
│   ├── VectorOperationsRefactored.tsx
│   ├── MatrixOperationsRefactored.tsx
│   ├── OrthonormalizationRefactored.tsx
│   └── VectorDependencyRefactored.tsx
└── ARCHITECTURE.md        # Esta documentación
```

## 🚀 Cómo Usar la Nueva Arquitectura

### Ejemplo: Operaciones con Vectores

```javascript
// 1. Crear entidades
const vector1 = new Vector3D(3, 4, 0, 'A');
const vector2 = new Vector3D(1, 2, 0, 'B');

// 2. Usar servicio para cálculos
const result = VectorOperationsService.add(vector1, vector2);

// 3. Usar renderer para visualización
const renderer = new VectorRenderer(canvas);
renderer.drawVector(result);

// 4. Usar persistencia para guardar
const persistence = new VectorPersistence();
persistence.saveVector(result, 'result');
```

### Ejemplo: Análisis de Dependencia

```javascript
// 1. Crear conjunto de vectores
const vectors = [
  new Vector3D(1, 2, 3),
  new Vector3D(2, 4, 6),
  new Vector3D(3, 6, 9)
];

// 2. Analizar dependencia
const isDependent = VectorDependencyService.areLinearlyDependent(vectors);

// 3. Obtener análisis detallado
const analysis = VectorDependencyService.analyzeByGaussJordan(vectors);
```

## 🔧 Migración de Componentes Existentes

Para migrar un componente existente:

1. **Identificar responsabilidades mixtas**
2. **Extraer lógica de negocio a servicios**
3. **Crear entidades para datos**
4. **Implementar persistencia si es necesario**
5. **Crear renderers para visualización**
6. **Refactorizar componente React para solo presentación**

## 📊 Métricas de Calidad

- **Cohesión:** Alta (cada clase tiene responsabilidad única)
- **Acoplamiento:** Bajo (dependencias mínimas y claras)
- **Reutilización:** Alta (servicios y entidades reutilizables)
- **Testabilidad:** Alta (clases independientes y testeable)
- **Mantenibilidad:** Alta (cambios localizados y predecibles)

## 🎉 Conclusión

La refactorización ha transformado un proyecto con componentes monolíticos en una arquitectura limpia y mantenible que sigue estrictamente el Principio de Responsabilidad Única. Cada clase tiene una responsabilidad específica, lo que facilita el testing, mantenimiento y extensión del código.
