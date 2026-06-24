import prisma from './prisma';

export const eventService = {
  async processEvent(event: any) {
    // Persist to database
    await prisma.workEvent.create({
      data: {
        id: event.id,
        source: event.source,
        sourceId: event.sourceId,
        type: event.type,
        title: event.title,
        description: event.description,
        createdAt: event.createdAt,
        dueDate: event.dueDate,
        metadata: event.metadata ? JSON.stringify(event.metadata) : null,
        userId: event.userId,
      },
    });

    // We can emit to analytics, notifications etc here later
    console.log(`[EventService] Processed ${event.source} event: ${event.title}`);
  }
};
