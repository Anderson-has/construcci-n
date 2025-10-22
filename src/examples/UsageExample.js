/**
 * Ejemplo de uso de la nueva arquitectura refactorizada
 * Demuestra cómo usar las clases separadas por responsabilidades
 */

// Importar todas las clases de la nueva arquitectura
import { Vector3D } from '../models/Vector3D.js';
import { VectorSet } from '../models/VectorSet.js';
import { Matrix } from '../models/Matrix.js';

import { VectorOperationsService } from '../services/VectorOperationsService.js';
import { MatrixOperationsService } from '../services/MatrixOperationsService.js';
import { OrthonormalizationService } from '../services/OrthonormalizationService.js';
import { VectorDependencyService } from '../services/VectorDependencyService.js';

import { VectorPersistence } from '../persistence/VectorPersistence.js';
import { MatrixPersistence } from '../persistence/MatrixPersistence.js';

import { VectorRenderer } from '../presentation/VectorRenderer.js';
import { MatrixRenderer } from '../presentation/MatrixRenderer.js';
import { VisualizationController } from '../presentation/VisualizationController.js';

/**
 * Ejemplo 1: Operaciones con Vectores
 */
export function vectorOperationsExample() {
  console.log('=== Ejemplo 1: Operaciones con Vectores ===');
  
  // 1. Crear entidades (responsabilidad: almacenar datos)
  const vectorA = new Vector3D(3, 4, 0, 'A');
  const vectorB = new Vector3D(1, 2, 0, 'B');
  
  console.log('Vector A:', vectorA.toString());
  console.log('Vector B:', vectorB.toString());
  
  // 2. Usar servicio para cálculos (responsabilidad: lógica de negocio)
  const sum = VectorOperationsService.add(vectorA, vectorB);
  const dotProduct = VectorOperationsService.dotProduct(vectorA, vectorB);
  const magnitude = VectorOperationsService.magnitude(vectorA);
  
  console.log('A + B =', sum.toString());
  console.log('A • B =', dotProduct);
  console.log('|A| =', magnitude);
  
  // 3. Usar persistencia (responsabilidad: guardar datos)
  const persistence = new VectorPersistence();
  const vectorSet = new VectorSet([vectorA, vectorB]);
  persistence.saveVectorSet(vectorSet);
  console.log('Vectores guardados en localStorage');
  
  return { vectorA, vectorB, sum, dotProduct, magnitude };
}

/**
 * Ejemplo 2: Operaciones con Matrices
 */
export function matrixOperationsExample() {
  console.log('\n=== Ejemplo 2: Operaciones con Matrices ===');
  
  // 1. Crear entidades
  const matrixA = new Matrix(2, 2, [[1, 2], [3, 4]], 'A');
  const matrixB = new Matrix(2, 2, [[5, 6], [7, 8]], 'B');
  
  console.log('Matriz A:', matrixA.toString());
  console.log('Matriz B:', matrixB.toString());
  
  // 2. Usar servicio para cálculos
  const sum = MatrixOperationsService.add(matrixA, matrixB);
  const product = MatrixOperationsService.multiply(matrixA, matrixB);
  const determinant = MatrixOperationsService.determinant(matrixA);
  
  console.log('A + B =', sum.toString());
  console.log('A × B =', product.toString());
  console.log('det(A) =', determinant);
  
  // 3. Usar persistencia
  const persistence = new MatrixPersistence();
  persistence.saveMatrix(matrixA, 'matrixA');
  persistence.saveMatrix(matrixB, 'matrixB');
  console.log('Matrices guardadas en localStorage');
  
  return { matrixA, matrixB, sum, product, determinant };
}

/**
 * Ejemplo 3: Ortonormalización
 */
export function orthonormalizationExample() {
  console.log('\n=== Ejemplo 3: Ortonormalización ===');
  
  // 1. Crear entidades
  const vectors = [
    new Vector3D(1, 1, 0, 'v1'),
    new Vector3D(1, 0, 1, 'v2'),
    new Vector3D(0, 1, 1, 'v3')
  ];
  
  console.log('Vectores originales:');
  vectors.forEach(v => console.log(v.toString()));
  
  // 2. Usar servicio para ortonormalización
  const result = OrthonormalizationService.orthonormalize(vectors);
  
  console.log('\nVectores ortogonales:');
  result.orthogonal.forEach(v => console.log(v.toString()));
  
  console.log('\nVectores ortonormales:');
  result.orthonormal.forEach(v => console.log(v.toString()));
  
  // 3. Verificar propiedades
  const isOrthogonal = OrthonormalizationService.isOrthogonal(result.orthogonal);
  const isOrthonormal = OrthonormalizationService.isOrthonormal(result.orthonormal);
  
  console.log('\nVerificación:');
  console.log('Son ortogonales:', isOrthogonal);
  console.log('Son ortonormales:', isOrthonormal);
  
  return result;
}

/**
 * Ejemplo 4: Análisis de Dependencia
 */
export function dependencyAnalysisExample() {
  console.log('\n=== Ejemplo 4: Análisis de Dependencia ===');
  
  // 1. Crear entidades
  const vectors = [
    new Vector3D(1, 2, 3),
    new Vector3D(2, 4, 6), // Múltiplo del primero
    new Vector3D(3, 6, 9)  // Múltiplo del primero
  ];
  
  console.log('Vectores para análisis:');
  vectors.forEach((v, i) => console.log(`v${i+1}:`, v.toString()));
  
  // 2. Usar servicio para análisis
  const isDependent = VectorDependencyService.areLinearlyDependent(vectors);
  const rank = VectorDependencyService.calculateRank(vectors);
  const combinations = VectorDependencyService.findLinearCombinations(vectors);
  
  console.log('\nResultados del análisis:');
  console.log('Son dependientes:', isDependent);
  console.log('Rango:', rank);
  console.log('Combinaciones lineales encontradas:', combinations.length);
  
  if (combinations.length > 0) {
    combinations.forEach(combo => {
      console.log('-', combo.description);
    });
  }
  
  return { isDependent, rank, combinations };
}

/**
 * Ejemplo 5: Visualización
 */
export function visualizationExample(canvas) {
  console.log('\n=== Ejemplo 5: Visualización ===');
  
  if (!canvas) {
    console.log('Canvas no proporcionado, saltando ejemplo de visualización');
    return;
  }
  
  // 1. Crear entidades
  const vectors = [
    new Vector3D(3, 4, 0, 'A'),
    new Vector3D(1, 2, 0, 'B'),
    new Vector3D(2, 1, 0, 'C')
  ];
  
  // 2. Usar renderer para visualización
  const renderer = new VectorRenderer(canvas, {
    scale: 30,
    showGrid: true,
    showAxes: true
  });
  
  // 3. Renderizar vectores
  renderer.clear();
  renderer.drawAxes();
  renderer.drawGrid();
  renderer.drawVectors(vectors, {
    colors: ['#ff6b6b', '#4ecdc4', '#45b7d1']
  });
  
  console.log('Vectores renderizados en canvas');
  
  return renderer;
}

/**
 * Ejemplo 6: Controlador de Visualización
 */
export function visualizationControllerExample(canvas) {
  console.log('\n=== Ejemplo 6: Controlador de Visualización ===');
  
  if (!canvas) {
    console.log('Canvas no proporcionado, saltando ejemplo de controlador');
    return;
  }
  
  // 1. Crear controlador
  const controller = new VisualizationController();
  
  // 2. Registrar renderer
  const renderer = controller.registerVectorRenderer('main', canvas, {
    scale: 25,
    colors: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4']
  });
  
  // 3. Crear vectores
  const vectors = [
    new Vector3D(2, 3, 0, 'v1'),
    new Vector3D(-1, 2, 0, 'v2')
  ];
  
  // 4. Renderizar
  controller.renderVectors('main', vectors);
  
  console.log('Controlador de visualización configurado');
  
  return controller;
}

/**
 * Ejemplo completo que demuestra toda la arquitectura
 */
export function completeExample(canvas = null) {
  console.log('🚀 Ejemplo Completo de la Arquitectura Refactorizada');
  console.log('====================================================');
  
  try {
    // Ejecutar todos los ejemplos
    const vectorResult = vectorOperationsExample();
    const matrixResult = matrixOperationsExample();
    const orthonormalResult = orthonormalizationExample();
    const dependencyResult = dependencyAnalysisExample();
    
    if (canvas) {
      visualizationExample(canvas);
      visualizationControllerExample(canvas);
    }
    
    console.log('\n✅ Todos los ejemplos ejecutados correctamente');
    console.log('\n📊 Resumen de la arquitectura:');
    console.log('- ✅ Entidades: Vector3D, Matrix, VectorSet');
    console.log('- ✅ Servicios: Operaciones matemáticas');
    console.log('- ✅ Persistencia: localStorage');
    console.log('- ✅ Presentación: Renderers y controladores');
    console.log('- ✅ Separación de responsabilidades: Completada');
    
    return {
      vectorResult,
      matrixResult,
      orthonormalResult,
      dependencyResult
    };
    
  } catch (error) {
    console.error('❌ Error en el ejemplo:', error);
    throw error;
  }
}

// Exportar función principal para uso en navegador
if (typeof window !== 'undefined') {
  window.ArchitectureExample = {
    vectorOperationsExample,
    matrixOperationsExample,
    orthonormalizationExample,
    dependencyAnalysisExample,
    visualizationExample,
    visualizationControllerExample,
    completeExample
  };
}
