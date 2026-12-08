import { Project, ProjectMetadata, CodeFile } from '@/types/project';
import fs from 'fs';
import path from 'path';

// Helper function to read code files
function readCodeFile(projectId: string, filename: string): string {
  try {
    const filePath = path.join(process.cwd(), 'projects', projectId, filename);
    return fs.readFileSync(filePath, 'utf-8');
  } catch (error) {
    console.error(`Failed to read file: ${filename}`, error);
    return `// Error loading file: ${filename}`;
  }
}

// Helper function to get all code files for a project
function getProjectCodeFiles(projectId: string, files: string[]): CodeFile[] {
  return files.map(filename => ({
    filename,
    code: readCodeFile(projectId, filename),
  }));
}

// Dynamically import projects to enable code splitting
const projects: Record<string, () => Promise<Project>> = {
  'life-punch-card': async () => {
    const module = await import('./life-punch-card');
    return {
      metadata: (await import('./life-punch-card/metadata.json')).default as ProjectMetadata,
      Component: module.default,
      codeFiles: getProjectCodeFiles('life-punch-card', ['index.tsx', 'data.ts', 'example.ts', 'style.css']),
    };
  },
  'meal-planner': async () => {
    const module = await import('./meal-planner');
    
    // Define all code files for this project
    const codeFiles = getProjectCodeFiles('meal-planner', [
      'index.tsx',
      'components/MealPlannerTool.tsx',
      'components/AddMealModal.tsx',
      'components/EditMealModal.tsx',
      'components/WeekPager.tsx',
      'components/MealGrid.tsx',
      'components/MealCard.tsx',
      'components/MealCarousel.tsx',
      'components/MealCombobox.tsx',
      'components/IngredientEditor.tsx',
      'components/GroceryListDialog.tsx',
      'components/WeekCopyDialog.tsx',
      'components/ResponsiveMealDialog.tsx',
      'components/mealPlannerData.ts',
      'components/types.ts',
    ]);
    
    return {
      metadata: (await import('./meal-planner/metadata.json')).default as ProjectMetadata,
      Component: module.default,
      codeFiles,
    };
  },
  'aquarium-manager': async () => {
    const module = await import('./aquarium-manager');

    const codeFiles = getProjectCodeFiles('aquarium-manager', [
      'index.tsx',
      'components/AquariumHeader.tsx',
      'components/SetupWizard.tsx',
      'components/InhabitantList.tsx',
      'components/AddInhabitantModal.tsx',
      'components/ActivityDashboard.tsx',
      'components/AddActivityTypeModal.tsx',
      'components/LogActivityModal.tsx',
      'components/EquipmentInventory.tsx',
      'components/AddEquipmentModal.tsx',
    ]);

    return {
      metadata: (await import('./aquarium-manager/metadata.json')).default as ProjectMetadata,
      Component: module.default,
      codeFiles,
    };
  },
  'pomodoro-timer': async () => {
    const module = await import('./pomodoro-timer');

    const codeFiles = getProjectCodeFiles('pomodoro-timer', [
      'index.tsx',
      'components/TimerDisplay.tsx',
      'components/TimerControls.tsx',
      'components/CycleIndicator.tsx',
      'components/CelebrationAnimation.tsx',
      'components/SessionHistory.tsx',
      'components/SettingsPanel.tsx',
      'components/TodaySummary.tsx',
    ]);

    return {
      metadata: (await import('./pomodoro-timer/metadata.json')).default as ProjectMetadata,
      Component: module.default,
      codeFiles,
    };
  },
  // Add new projects here following the same pattern
};

export async function getProject(id: string): Promise<Project | null> {
  const loader = projects[id];
  if (!loader) return null;
  return await loader();
}

export async function getAllProjects(): Promise<Project[]> {
  const projectList = await Promise.all(
    Object.keys(projects).map(async (id) => {
      const loader = projects[id];
      return await loader();
    })
  );
  return projectList;
}

export async function getProjectMetadata(id: string): Promise<ProjectMetadata | null> {
  try {
    const metadata = await import(`./${id}/metadata.json`);
    return metadata.default;
  } catch {
    return null;
  }
}

export async function getAllProjectMetadata(): Promise<ProjectMetadata[]> {
  const metadataList = await Promise.all(
    Object.keys(projects).map(async (id) => {
      const metadata = await getProjectMetadata(id);
      return metadata;
    })
  );
  return metadataList.filter(Boolean) as ProjectMetadata[];
}
