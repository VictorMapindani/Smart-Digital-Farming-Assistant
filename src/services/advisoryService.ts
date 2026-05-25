import { firestore } from '../config/firebase';
import { CropAdvisory, CropStage, Field, CropStageInfo } from '../types';
import { differenceInDays, differenceInMinutes } from 'date-fns';

// Crop stage definitions (days from planting)
export const CROP_STAGES: CropStageInfo[] = [
  {
    stage: 'planting',
    name: 'Planting',
    daysFromPlanting: { min: 0, max: 7 },
    advisories: {
      default: [
        'Ensure proper seed spacing (30-40cm between rows)',
        'Plant at correct depth (5-8cm)',
        'Apply basal fertilizer',
        'Water immediately after planting',
      ],
    },
  },
  {
    stage: 'emergence',
    name: 'Emergence',
    daysFromPlanting: { min: 7, max: 21 },
    advisories: {
      default: [
        'Monitor for uniform emergence',
        'Control weeds early',
        'Apply first top dressing',
        'Check for pest damage',
      ],
    },
  },
  {
    stage: 'vegetative',
    name: 'Vegetative Growth',
    daysFromPlanting: { min: 21, max: 50 },
    advisories: {
      default: [
        'Continue weed control',
        'Apply second top dressing',
        'Monitor for early blight',
        'Ensure adequate soil moisture',
        'Hill up plants to support tuber development',
      ],
    },
  },
  {
    stage: 'flowering',
    name: 'Flowering',
    daysFromPlanting: { min: 50, max: 70 },
    advisories: {
      default: [
        'Critical stage for disease monitoring',
        'Watch for late blight symptoms',
        'Maintain consistent moisture',
        'Avoid overhead irrigation during flowering',
        'Apply protective fungicides if needed',
      ],
    },
  },
  {
    stage: 'tuber_formation',
    name: 'Tuber Formation',
    daysFromPlanting: { min: 70, max: 100 },
    advisories: {
      default: [
        'Tubers are forming - maintain soil moisture',
        'Continue disease monitoring',
        'Avoid water stress',
        'Monitor for late blight',
        'Apply final top dressing if needed',
      ],
    },
  },
  {
    stage: 'maturation',
    name: 'Maturation',
    daysFromPlanting: { min: 100, max: 120 },
    advisories: {
      default: [
        'Reduce irrigation gradually',
        'Allow vines to senesce naturally',
        'Stop applying fertilizers',
        'Prepare for harvest',
        'Monitor skin set',
      ],
    },
  },
  {
    stage: 'harvest',
    name: 'Harvest',
    daysFromPlanting: { min: 120, max: 150 },
    advisories: {
      default: [
        'Harvest when vines are dead',
        'Handle tubers carefully to avoid damage',
        'Cure potatoes in a cool, dark place',
        'Sort and grade potatoes',
        'Store in proper conditions',
      ],
    },
  },
];

export const advisoryService = {
  // Determine current crop stage
  getCurrentStage: (field: Field): CropStage => {
    const daysSincePlanting = differenceInDays(new Date(), field.plantingDate);

    for (const stageInfo of CROP_STAGES) {
      if (
        daysSincePlanting >= stageInfo.daysFromPlanting.min &&
        daysSincePlanting <= stageInfo.daysFromPlanting.max
      ) {
        return stageInfo.stage;
      }
    }

    // Default to harvest if beyond all stages
    return 'harvest';
  },

  // Generate advisory for field
  generateAdvisory: async (field: Field): Promise<CropAdvisory> => {
    try {
      const stage = advisoryService.getCurrentStage(field);
      const daysSincePlanting = differenceInDays(new Date(), field.plantingDate);
      const stageInfo = CROP_STAGES.find(s => s.stage === stage)!;

      // Get variety-specific advisories or use default
      const advisories =
        stageInfo.advisories[field.variety] || stageInfo.advisories.default;
      const message = advisories.join('\n\n');

      const advisory: CropAdvisory = {
        id: '',
        fieldId: field.id,
        stage,
        title: `${stageInfo.name} Stage Advisory`,
        message,
        variety: field.variety,
        daysSincePlanting,
        createdAt: new Date(),
        read: false,
      };

      // Save to Firestore
      const advisoryRef = firestore().collection('advisories').doc();
      advisory.id = advisoryRef.id;
      await advisoryRef.set(advisory);

      return advisory;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to generate advisory');
    }
  },

  // Get advisories for field
  getAdvisoriesByField: async (fieldId: string): Promise<CropAdvisory[]> => {
    try {
      const snapshot = await firestore()
        .collection('advisories')
        .where('fieldId', '==', fieldId)
        .get();

      const advisories = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as CropAdvisory[];

      return advisories.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch advisories');
    }
  },

  // Mark advisory as read
  markAsRead: async (advisoryId: string): Promise<void> => {
    try {
      await firestore()
        .collection('advisories')
        .doc(advisoryId)
        .update({ read: true });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to mark advisory as read');
    }
  },

  // Check and create new advisories for all fields
  checkAndCreateAdvisories: async (fields: Field[]): Promise<CropAdvisory[]> => {
    const newAdvisories: CropAdvisory[] = [];

    for (const field of fields) {
      try {
        // Get latest advisory for this field
        const existingAdvisories = await advisoryService.getAdvisoriesByField(
          field.id,
        );
        const latestAdvisory = existingAdvisories[0];

        const currentStage = advisoryService.getCurrentStage(field);

        // Create new advisory if stage changed or no advisory exists
        if (
          !latestAdvisory ||
          latestAdvisory.stage !== currentStage ||
          differenceInMinutes(new Date(), latestAdvisory.createdAt) >= 1 //differenceInMinutes(new Date(), latestAdvisory.createdAt) >= 2 isa iyi kana uchida minutes (apa is 2 min)
        ) {
          const advisory = await advisoryService.generateAdvisory(field);
          newAdvisories.push(advisory);
        }
      } catch (error) {
        console.error(`Failed to check advisory for field ${field.id}:`, error);
      }
    }

    return newAdvisories;
  },
};

