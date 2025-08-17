import { NextRequest, NextResponse } from 'next/server'
import { guides } from '../route'

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const guide = guides.find(g => g.slug === params.slug || g.id === params.slug)
    
    if (!guide) {
      return NextResponse.json(
        { error: 'Guide not found' },
        { status: 404 }
      )
    }

    // Increment view count
    guide.views++

    return NextResponse.json(guide)
  } catch (error) {
    console.error('Error fetching guide:', error)
    return NextResponse.json(
      { error: 'Failed to fetch guide' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const guideIndex = guides.findIndex(g => g.slug === params.slug || g.id === params.slug)
    
    if (guideIndex === -1) {
      return NextResponse.json(
        { error: 'Guide not found' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const updatedGuide = {
      ...guides[guideIndex],
      ...body,
      updatedAt: new Date().toISOString()
    }

    guides[guideIndex] = updatedGuide
    return NextResponse.json(updatedGuide)
  } catch (error) {
    console.error('Error updating guide:', error)
    return NextResponse.json(
      { error: 'Failed to update guide' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const guideIndex = guides.findIndex(g => g.slug === params.slug || g.id === params.slug)
    
    if (guideIndex === -1) {
      return NextResponse.json(
        { error: 'Guide not found' },
        { status: 404 }
      )
    }

    const deletedGuide = guides.splice(guideIndex, 1)[0]
    return NextResponse.json(deletedGuide)
  } catch (error) {
    console.error('Error deleting guide:', error)
    return NextResponse.json(
      { error: 'Failed to delete guide' },
      { status: 500 }
    )
  }
}