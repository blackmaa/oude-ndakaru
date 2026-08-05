'use client'

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

export function SizeGuide() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="link" className="text-sm text-gold-500 hover:text-gold-600">
          Guide des tailles
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Guide des tailles</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2">Taille</th>
                <th className="text-left py-2">Pied (cm)</th>
                <th className="text-left py-2">UK</th>
                <th className="text-left py-2">US</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-2">38</td>
                <td>24.0</td>
                <td>5</td>
                <td>7</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">39</td>
                <td>24.5</td>
                <td>5.5</td>
                <td>7.5</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">40</td>
                <td>25.0</td>
                <td>6</td>
                <td>8</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">41</td>
                <td>25.5</td>
                <td>6.5</td>
                <td>8.5</td>
              </tr>
              <tr className="border-b">
                <td className="py-2">42</td>
                <td>26.0</td>
                <td>7</td>
                <td>9</td>
              </tr>
              <tr>
                <td className="py-2">43</td>
                <td>26.5</td>
                <td>7.5</td>
                <td>9.5</td>
              </tr>
            </tbody>
          </table>
          <p className="text-xs text-muted-foreground">
            * Mesurez la longueur de votre pied pour choisir la taille idéale.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}