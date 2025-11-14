import express from 'express';
import { PrismaClient } from '@prisma/client';
// Impor DTO kita dari package bersama
// Pastikan nama package.json Anda "@scheduler/shared-types"
import { OrganizerSettingsDto, WorkingHours } from '@scheduler/shared-types/src';

const prisma = new PrismaClient();
const router = express.Router();

// Asumsikan kita punya ID organizer 'hardcoded' untuk MVP
// Nanti, Anda harus membuat organizer ini di DB Anda
const MOCK_ORGANIZER_ID = "clxkqw4l5000008l430s17k1a"; // GANTI DENGAN ID CUID ASLI

// --- GET /api/settings ---
router.get('/', async (req, res) => {
  try {
    const organizer = await prisma.organizer.findUnique({
      where: { id: MOCK_ORGANIZER_ID },
      include: { settings: true },
    });

    if (!organizer) {
      // Jika organizer belum ada, buat satu untuk testing
      const newOrg = await prisma.organizer.create({
        data: { id: MOCK_ORGANIZER_ID, timezone: 'Asia/Jakarta' }
      });
      console.log('Membuat MOCK_ORGANIZER baru:', newOrg.id);
      
      const defaultSettings: OrganizerSettingsDto = {
        timezone: newOrg.timezone,
        meetingDuration: 30,
        bufferBefore: 0,
        bufferAfter: 0,
        minNoticeHours: 24,
        workingHours: {},
      };
      return res.json(defaultSettings);
    }
    
    const settings = organizer.settings || {};
    const response: OrganizerSettingsDto = {
      timezone: organizer.timezone,
      meetingDuration: settings.meetingDuration || 30,
      bufferBefore: settings.bufferBefore || 0,
      bufferAfter: settings.bufferAfter || 0,
      minNoticeHours: settings.minNoticeHours || 24,
      workingHours: (settings.workingHours as WorkingHours) || {},
    };
    
    res.json(response);
  } catch (error) {
    console.error('Gagal mengambil settings:', error);
    res.status(500).json({ error: 'Gagal mengambil settings' });
  }
});

// --- POST /api/settings ---
router.post('/', async (req, res) => {
  try {
    const {
      timezone,
      meetingDuration,
      bufferBefore,
      bufferAfter,
      minNoticeHours,
      workingHours,
    } = req.body as OrganizerSettingsDto;

    // 1. Update timezone di model Organizer
    await prisma.organizer.update({
      where: { id: MOCK_ORGANIZER_ID },
      data: { timezone },
    });

    // 2. Buat atau Update (upsert) settings
    const updatedSettingsData = {
      meetingDuration,
      bufferBefore,
      bufferAfter,
      minNoticeHours,
      workingHours: workingHours as any, // Prisma mengharapkan tipe Json
    };

    const settings = await prisma.organizerSettings.upsert({
      where: { organizerId: MOCK_ORGANIZER_ID },
      update: updatedSettingsData,
      create: {
        ...updatedSettingsData,
        organizerId: MOCK_ORGANIZER_ID,
      },
    });

    res.status(200).json(settings);
  } catch (error) {
    console.error('Gagal menyimpan settings:', error);
    res.status(500).json({ error: 'Gagal menyimpan settings' });
  }
});

export default router;